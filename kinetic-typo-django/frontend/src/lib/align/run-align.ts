/// <reference lib="webworker" />
import * as ort from "onnxruntime-web";
import { logSoftmaxRows } from "./ctc-align";
import { ALIGN_MODELS, alignModelUrl, type AlignModelInfo, type AlignPrecision } from "./models";
import { ALIGN_SAMPLE_RATE, type AlignRequest, type AlignResponse } from "./protocol";
import { alignLines, type EmitFn } from "./two-pass";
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

async function loadModel(m: AlignModelInfo, precision: AlignPrecision, post: (msg: AlignResponse) => void) {
  const vocabJson = (await (
    await fetch(alignModelUrl(m, m.vocab), { referrerPolicy: "no-referrer" })
  ).json()) as Record<string, number>;
  const vocab = new Map(Object.entries(vocabJson));
  const blank = vocab.get(m.blankToken);
  if (blank === undefined) throw new Error(`정렬 모델 어휘에 ${m.blankToken}이 없습니다`);
  ort.env.wasm.wasmPaths = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;
  const open = async (file: string, provider: "webgpu" | "wasm") => {
    const bytes = await cachedBytes(alignModelUrl(m, file), (progress) =>
      post({ type: "load-progress", progress }),
    );
    return ort.InferenceSession.create(new Uint8Array(bytes), { executionProviders: [provider] });
  };
  if (precision === "fp16" && m.gpuFile) {
    try {
      return { session: await open(m.gpuFile, "webgpu"), vocab, blank };
    } catch (err) {
      // No GPU, or no half-precision support on it: the int8 model on the CPU still works
      console.warn("Alignment on WebGPU failed, using the CPU model:", err);
      post({ type: "fallback", reason: err instanceof Error ? err.message : String(err) });
    }
  }
  return { session: await open(m.file, "wasm"), vocab, blank };
}

/** Model input is cut into chunks this long, so a long stretch fits in memory. */
const CHUNK_SEC = 15;

export async function runAlign(req: AlignRequest, post: (msg: AlignResponse) => void): Promise<void> {
  post({ type: "status", status: "loading-model" });
  const { session, vocab, blank } = await loadModel(ALIGN_MODELS[req.language], req.precision, post);
  post({ type: "status", status: "aligning" });
  const inputName = session.inputNames[0];
  const outputName = session.outputNames[0];

  const emit: EmitFn = async (startSec, endSec) => {
    const from = Math.max(0, Math.floor(startSec * ALIGN_SAMPLE_RATE));
    const to = Math.min(req.audio.length, Math.ceil(endSec * ALIGN_SAMPLE_RATE));
    if (to - from < ALIGN_SAMPLE_RATE * 0.2) return null;
    const chunk = CHUNK_SEC * ALIGN_SAMPLE_RATE;
    const parts: Float32Array[] = [];
    let frames = 0;
    let vocabSize = 0;
    for (let at = from; at < to; at += chunk) {
      // A short tail joins the chunk before it
      const end = to - (at + chunk) < ALIGN_SAMPLE_RATE * 2 ? to : at + chunk;
      const input = normalizeAudio(req.audio.subarray(at, end));
      const out = (await session.run({ [inputName]: new ort.Tensor("float32", input, [1, input.length]) }))[
        outputName
      ];
      const [, t, v] = out.dims as number[];
      parts.push(logSoftmaxRows(out.data as Float32Array, t, v));
      out.dispose?.();
      frames += t;
      vocabSize = v;
      if (end === to) break;
    }
    const logProbs = new Float32Array(frames * vocabSize);
    let at = 0;
    for (const p of parts) {
      logProbs.set(p, at);
      at += p.length;
    }
    return {
      logProbs,
      frames,
      vocabSize,
      startSec: from / ALIGN_SAMPLE_RATE,
      frameSec: (to - from) / ALIGN_SAMPLE_RATE / frames,
    };
  };

  try {
    const lines = await alignLines(req.lines, req.duration, vocab, blank, emit, (progress) =>
      post({ type: "align-progress", progress }),
    );
    post({ type: "aligned", lines });
  } finally {
    await session.release();
  }
}
