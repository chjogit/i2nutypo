import type { AlignLineResult, AlignRequest, AlignResponse } from "./protocol";

export interface AlignCallbacks {
  onStatus: (status: "loading-model" | "aligning") => void;
  onLoadProgress: (progress: number) => void;
  onProgress: (progress: number) => void;
}

export interface AlignHandle {
  result: Promise<AlignLineResult[]>;
  cancel: () => void;
}

/** Aligns the lines in a fresh worker, terminated when done. The worker takes ownership of the audio. */
export function alignInWorker(
  audio: Float32Array,
  language: AlignRequest["language"],
  segments: AlignRequest["segments"],
  callbacks: AlignCallbacks,
): AlignHandle {
  const worker = new Worker(new URL("./align-worker.js", import.meta.url), { type: "module" });
  let rejectFn: (err: Error) => void = () => {};
  const result = new Promise<AlignLineResult[]>((resolve, reject) => {
    rejectFn = reject;
    worker.onmessage = (e: MessageEvent<AlignResponse>) => {
      const msg = e.data;
      if (msg.type === "status") callbacks.onStatus(msg.status);
      else if (msg.type === "load-progress") callbacks.onLoadProgress(msg.progress);
      else if (msg.type === "align-progress") callbacks.onProgress(msg.progress);
      else if (msg.type === "aligned") {
        worker.terminate();
        resolve(msg.lines);
      } else {
        worker.terminate();
        reject(new Error(msg.message));
      }
    };
    worker.onerror = (e) => {
      worker.terminate();
      reject(new Error(e.message || "정렬 워커 오류"));
    };
  });
  const req: AlignRequest = { type: "align", language, audio, segments };
  worker.postMessage(req, [audio.buffer]);
  return {
    result,
    cancel: () => {
      worker.terminate();
      rejectFn(new Error("cancelled"));
    },
  };
}
