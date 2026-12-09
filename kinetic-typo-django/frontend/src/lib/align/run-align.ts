/// <reference lib="webworker" />
import * as ort from "onnxruntime-web";
import { charStartTimes, forcedAlign, logSoftmaxRows, tokenizeForVocab } from "./ctc-align";
import { ALIGN_MODELS, alignModelUrl, type AlignModelInfo } from "./models";
import { ALIGN_SAMPLE_RATE, type AlignLineResult, type AlignRequest, type AlignResponse } from "./protocol";
import { normalizeAudio } from "./segments";

// Runs inside the align worker (workers/align.worker.ts). The model is
// downloaded once into Cache Storage and run on the CPU (WebAssembly):
// int8 models are what onnxruntime-web runs best there, and one line at a
// time keeps memory small.

const ORT_VERSION = "1.22.0-dev.20250409-89f8206ba4";
const CACHE_NAME = "kinetic-typo-align";

/** Fetches a file through the cache, reporting download progress (0..1). */
export async function cachedBytes(url: string, onProgress?: (p: number) => void): Promise<ArrayBuffer> {
  const cache = typeof caches !== "undefined" ? await caches.open(CACHE_NAME).catch(() => null) : null;
  const hit = await cache?.match(url);
  if (hit) {
    onProgress?.(1);
    return hit.arrayBuffer();
  }
  const res = await fetch(url, { referrerPolicy: "no-referrer" });
  if (!res.ok || !res.body) throw new Error(`모델 파일을 내려받지 못했습니다 (${res.status})`);
  const total = Number(res.headers.get("content-length")) || 0;
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.length;
    if (total) onProgress?.(Math.min(1, got / total));
  }
  const bytes = new Uint8Array(got);
  let at = 0;
  for (const p of parts) {
    bytes.set(p, at);
    at += p.length;
  }
  // A full cache only costs the next download
  await cache
    ?.put(url, new Response(bytes, { headers: { "content-type": "application/octet-stream" } }))
    .catch(() => {});
  onProgress?.(1);
  return bytes.buffer;
}

async function loadModel(m: AlignModelInfo, post: (msg: AlignResponse) => void) {
  const vocabJson = (await (
    await fetch(alignModelUrl(m, m.vocab), { referrerPolicy: "no-referrer" })
  ).json()) as Record<string, number>;
  const vocab = new Map(Object.entries(vocabJson));
  const blank = vocab.get(m.blankToken);
  if (blank === undefined) throw new Error(`정렬 모델 어휘에 ${m.blankToken}이 없습니다`);
  const bytes = await cachedBytes(alignModelUrl(m, m.file), (progress) =>
    post({ type: "load-progress", progress }),
  );
  ort.env.wasm.wasmPaths = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;
  const session = await ort.InferenceSession.create(new Uint8Array(bytes), { executionProviders: ["wasm"] });
  return { session, vocab, blank };
}

export async function runAlign(req: AlignRequest, post: (msg: AlignResponse) => void): Promise<void> {
  post({ type: "status", status: "loading-model" });
  const { session, vocab, blank } = await loadModel(ALIGN_MODELS[req.language], post);
  post({ type: "status", status: "aligning" });
  const inputName = session.inputNames[0];
  const outputName = session.outputNames[0];
  const lines: AlignLineResult[] = [];
  try {
    for (const [k, seg] of req.segments.entries()) {
      const from = Math.floor(seg.start * ALIGN_SAMPLE_RATE);
      const to = Math.min(req.audio.length, Math.ceil(seg.end * ALIGN_SAMPLE_RATE));
      const tokens = tokenizeForVocab(seg.text, vocab);
      let result: AlignLineResult = { lineIdx: seg.lineIdx, failed: true };
      if (to - from > ALIGN_SAMPLE_RATE * 0.2 && tokens.length > 0) {
        const input = normalizeAudio(req.audio.subarray(from, to));
        const feeds = { [inputName]: new ort.Tensor("float32", input, [1, input.length]) };
        const out = (await session.run(feeds))[outputName];
        const [, frames, vocabSize] = out.dims as number[];
        const logProbs = logSoftmaxRows(out.data as Float32Array, frames, vocabSize);
        out.dispose?.();
        const aligned = forcedAlign(logProbs, frames, vocabSize, tokens, blank);
        const times =
          aligned && charStartTimes(Array.from(seg.text).length, aligned.spans, from / ALIGN_SAMPLE_RATE);
        if (aligned && times) result = { lineIdx: seg.lineIdx, charTimes: times, score: aligned.score };
      }
      lines.push(result);
      post({ type: "align-progress", progress: (k + 1) / req.segments.length });
    }
  } finally {
    await session.release();
  }
  post({ type: "aligned", lines });
}
