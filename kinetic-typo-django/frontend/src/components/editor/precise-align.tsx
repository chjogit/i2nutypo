import { useEffect, useMemo, useRef, useState } from "react";
import { formatLrcTime } from "@/lib/lyrics/parse";
import { detectLyricsLanguage } from "@/lib/lyrics/tokenize";
import { alignInWorker, type AlignHandle } from "@/lib/align/align-client";
import { planAlignment } from "@/lib/align/apply";
import { alignModelFor, type AlignPrecision } from "@/lib/align/models";
import { detectAccelerator, type Accelerator } from "@/lib/sync/device";
import { formatAlignLog } from "@/lib/align/log";
import { alignLinesOf } from "@/lib/align/segments";
import type { LineAlignment } from "@/lib/align/two-pass";
import { decodeForWhisper } from "@/lib/sync/whisper-client";
import { useProjectStore } from "@/store/project-store";
import { confirmedLinesFor, lyricsKeyOf, useSyncResultStore } from "@/store/sync-result-store";
import { Tip } from "@/components/ui/tip";
import { ProgressTrack } from "@/components/ui/progress-track";
import { toast } from "@/components/ui/toast";

type Phase =
  | { kind: "idle" }
  | { kind: "decoding" }
  | { kind: "loading-model"; progress: number }
  | { kind: "aligning"; progress: number }
  | { kind: "done"; results: (LineAlignment | null)[]; fromVocals: boolean; fellBack: boolean }
  | { kind: "error"; message: string };

/**
 * Character-level forced alignment (the WhisperX method) on top of the line
 * starts already there: a wav2vec2 model hears each line and finds where
 * every character of it is sung. Lines it is unsure of keep their times.
 */
export function PreciseAlign({ vocals, disabled }: { vocals: Float32Array | null; disabled: boolean }) {
  const audio = useProjectStore((s) => s.audio);
  const lines = useProjectStore((s) => s.lines);
  const duration = useProjectStore((s) => s.duration);
  const applyAlignment = useProjectStore((s) => s.applyAlignment);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const jobRef = useRef<AlignHandle | null>(null);
  const [precision, setPrecision] = useState<AlignPrecision>("int8");
  const [accelerator, setAccelerator] = useState<Accelerator | null>(null);
  useEffect(() => {
    let alive = true;
    void detectAccelerator().then((acc) => {
      if (alive) setAccelerator(acc);
    });
    return () => {
      alive = false;
    };
  }, []);
  const model = useMemo(
    () => alignModelFor(detectLyricsLanguage(lines.map((l) => l.cleanText).join("\n"))),
    [lines],
  );

  const objectUrl = audio.kind === "upload" ? audio.objectUrl : null;
  useEffect(() => {
    jobRef.current?.cancel();
    setPhase({ kind: "idle" });
  }, [objectUrl]);
  useEffect(() => () => jobRef.current?.cancel(), []);

  // Lines speech recognition confirmed, for this song and these lyrics
  const syncResult = useSyncResultStore();
  const confirmed =
    objectUrl && syncResult.objectUrl === objectUrl && syncResult.lyricsKey === lyricsKeyOf(lines)
      ? syncResult.confirmed
      : null;

  const busy = phase.kind === "decoding" || phase.kind === "loading-model" || phase.kind === "aligning";

  const run = async () => {
    if (audio.kind !== "upload" || !model || busy) return;
    const project = useProjectStore.getState();
    const confirmed = confirmedLinesFor(audio.objectUrl, project.lines);
    const targets = alignLinesOf(project.lines).map((t) =>
      confirmed ? { ...t, sure: confirmed.has(t.lineIdx) } : t,
    );
    if (targets.length === 0) return;
    try {
      setPhase({ kind: "decoding" });
      // The worker takes the samples it is sent, so the kept vocals are copied
      const pcm = vocals ? vocals.slice() : await decodeForWhisper(audio.objectUrl);
      let fellBack = false;
      const usePrecision: AlignPrecision = model.gpuFile && accelerator === "webgpu" ? precision : "int8";
      const job = alignInWorker(pcm, model.language, usePrecision, targets, project.duration, {
        onFallback: () => {
          fellBack = true;
        },
        onStatus: (s) =>
          setPhase(
            s === "loading-model"
              ? { kind: "loading-model", progress: 0 }
              : { kind: "aligning", progress: 0 },
          ),
        onLoadProgress: (progress) => setPhase({ kind: "loading-model", progress }),
        onProgress: (progress) => setPhase({ kind: "aligning", progress }),
      });
      jobRef.current = job;
      const found = await job.result;
      jobRef.current = null;
      const results: (LineAlignment | null)[] = project.lines.map(() => null);
      for (const r of found) if (r) results[r.lineIdx] = r;
      setPhase({ kind: "done", results, fromVocals: Boolean(vocals), fellBack });
    } catch (err) {
      jobRef.current = null;
      const message = err instanceof Error ? err.message : String(err);
      if (message === "cancelled") {
        setPhase({ kind: "idle" });
        return;
      }
      console.warn("Forced alignment failed:", err);
      setPhase({
        kind: "error",
        message: /fetch|network/i.test(message)
          ? "정렬 모델을 내려받지 못했습니다. 인터넷 연결을 확인하세요."
          : message,
      });
      toast("정밀 정렬에 실패했습니다.", { tone: "error" });
    }
  };

  const done = phase.kind === "done" ? phase : null;
  const plan = useMemo(
    () => (done ? planAlignment(lines, done.results, duration, undefined, confirmed) : null),
    [done, lines, duration, confirmed],
  );

  if (!model) return null;
  const share = phase.kind === "loading-model" || phase.kind === "aligning" ? phase.progress || null : null;

  return (
    <div className="space-y-2 rounded-md border border-zinc-800 bg-zinc-950 p-2">
      <p className="flex items-center gap-1.5 font-semibold text-zinc-200">
        글자 단위 정밀 정렬
        <Tip>
          지금 줄 시작 시간을 기준으로 각 줄을 다시 듣고, 글자마다 불리는 시각을 찾아 줄 시작과 세부
          타이밍(글자 단위)을 맞춥니다. 음성 인식으로 싱크를 먼저 적용한 뒤 쓰면 좋습니다. {model.label} 정렬
          모델(
          {model.source}, {model.license}, 약 {model.sizeMb}MB)을 처음 한 번 내려받습니다. 음원은 밖으로
          보내지 않습니다.
        </Tip>
      </p>
      {model.gpuFile && (
        <div role="radiogroup" aria-label="정렬 모델 정밀도" className="grid grid-cols-2 gap-1">
          {(
            [
              { id: "int8", label: "가볍게 (CPU)", note: `${model.sizeMb}MB · 어디서나 동작` },
              {
                id: "fp16",
                label: "정밀하게 (GPU)",
                note: `${model.gpuSizeMb}MB · 압축 안 한 반정밀도, GPU 전용`,
              },
            ] as const
          ).map((o) => {
            const off = busy || (o.id === "fp16" && accelerator !== "webgpu");
            return (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={precision === o.id}
                disabled={off}
                title={
                  o.id === "fp16" && accelerator !== "webgpu"
                    ? "GPU(WebGPU)가 있어야 쓸 수 있습니다"
                    : undefined
                }
                onClick={() => setPrecision(o.id)}
                className={`rounded-md border px-2 py-1.5 text-left disabled:opacity-40 ${
                  precision === o.id
                    ? "border-tide-500 bg-tide-600/15 text-zinc-100"
                    : "border-zinc-800 text-zinc-400 hover:border-zinc-600"
                }`}
              >
                <span className="block text-xs font-semibold">{o.label}</span>
                <span className="block text-[11px] text-zinc-400">{o.note}</span>
              </button>
            );
          })}
        </div>
      )}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={run}
          disabled={audio.kind !== "upload" || busy || disabled || lines.length === 0}
          className="rounded-md bg-zinc-800 px-3 py-1.5 font-semibold text-zinc-100 hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {done ? "다시 정렬" : "글자 단위로 정렬"}
        </button>
        {busy && phase.kind !== "decoding" && (
          <button
            type="button"
            onClick={() => jobRef.current?.cancel()}
            className="text-zinc-400 hover:text-zinc-100"
          >
            취소
          </button>
        )}
        <span className="text-zinc-400" role="status">
          {phase.kind === "idle" &&
            `${vocals ? "분리된 보컬로" : "원곡으로"} 정렬${confirmed ? ` · 음성 인식 확인 ${confirmed.size}줄 기준` : ""}`}
          {phase.kind === "decoding" && "음원 읽는 중…"}
          {phase.kind === "loading-model" && `정렬 모델 준비 중… ${Math.round(phase.progress * 100)}%`}
          {phase.kind === "aligning" && `정렬 중… ${Math.round(phase.progress * 100)}%`}
        </span>
      </div>
      {busy && <ProgressTrack value={share} label="정밀 정렬 진행률" />}
      {phase.kind === "error" && <p className="text-red-400">정렬 실패: {phase.message}</p>}
      {done && plan && (
        <div className="space-y-2">
          <p className="text-zinc-300">
            <span className="font-semibold text-emerald-300">{plan.aligned}줄</span>을 글자 단위로 맞췄습니다
            {done.fromVocals ? " (분리된 보컬)" : " (원곡)"}
            {done.fellBack && ", GPU 모델을 못 켜서 CPU 모델로 정렬"}. 평균 확신도{" "}
            <span className="font-semibold text-tide-200">{Math.round(plan.meanScore * 100)}%</span>. 확신이
            낮거나 앞뒤 줄과 순서가 꼬이는 줄은 지금 시간을 그대로 둡니다. 기준점(음성 인식에서 확인된 줄,
            없으면 확신이 높은 줄) 사이의 나머지 줄은 한 번 더 함께 정렬했습니다(2차). 음성 인식에서 확인된
            줄은 시작이 1초 안에서 맞으면 확신도와 상관없이 글자 타이밍을 넣습니다.
          </p>
          <ol className="max-h-56 space-y-1 overflow-y-auto rounded-md border border-zinc-800 p-2">
            {lines.map((line, i) => {
              const r = done.results[i];
              const moved = plan.timings[i] !== undefined;
              return (
                <li key={i} className="flex items-baseline gap-2">
                  <span className={`w-4 shrink-0 ${moved ? "text-emerald-400" : "text-zinc-400"}`}>
                    {moved ? "✓" : "·"}
                  </span>
                  <span className="w-14 shrink-0 font-mono text-tide-300">
                    {formatLrcTime(plan.startTimes[i])}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-zinc-200">{line.cleanText}</span>
                  <span className="shrink-0 font-mono text-zinc-400">
                    {r ? `${Math.round(r.score * 100)}%` : "—"}
                  </span>
                </li>
              );
            })}
          </ol>
          <details>
            <summary className="cursor-pointer text-zinc-400">줄별 정렬 기록 (문제 확인용)</summary>
            <pre className="mt-1 max-h-56 overflow-auto whitespace-pre-wrap font-mono text-xs text-zinc-400">
              {formatAlignLog(lines, done.results, plan, confirmed)}
            </pre>
          </details>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={plan.aligned === 0}
              onClick={() => {
                applyAlignment(plan.startTimes, plan.timings);
                setPhase({ kind: "idle" });
                toast("글자 단위 타이밍을 적용했습니다. 세부 타이밍에서 고칠 수 있습니다.");
              }}
              className="rounded-md bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400"
            >
              가사에 적용
            </button>
            <button
              type="button"
              onClick={() => setPhase({ kind: "idle" })}
              className="text-zinc-400 hover:text-zinc-100"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
