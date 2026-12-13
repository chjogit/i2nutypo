// Lottie animations (Bodymovin JSON) as illustration layers. This file only
// reads the JSON; drawing is in lib/media/prop-lottie.ts.

export interface LottieInfo {
  width: number;
  height: number;
  /** Frames per second the animation was made at. */
  fps: number;
  /** First and end frame (exclusive), as in the file. */
  inFrame: number;
  outFrame: number;
  /** Seconds of one loop. */
  duration: number;
}

/** Biggest file read; a Lottie with embedded pictures past this is better as a video. */
export const MAX_LOTTIE_BYTES = 30 * 1024 * 1024;

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** The size and timing of a Lottie animation, or null when the JSON is not one. */
export function readLottie(data: unknown): LottieInfo | null {
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  const width = num(d.w);
  const height = num(d.h);
  const fps = num(d.fr);
  const inFrame = num(d.ip);
  const outFrame = num(d.op);
  if (!Array.isArray(d.layers) || typeof d.v !== "string") return null;
  if (width === null || height === null || fps === null || inFrame === null || outFrame === null) return null;
  if (width <= 0 || height <= 0 || fps <= 0 || fps > 240 || outFrame <= inFrame) return null;
  return { width, height, fps, inFrame, outFrame, duration: (outFrame - inFrame) / fps };
}

/** The Lottie frame to show `local` seconds into a loop. */
export function lottieFrameAt(info: Pick<LottieInfo, "fps" | "inFrame" | "outFrame">, local: number): number {
  const span = info.outFrame - info.inFrame;
  const f = (((local * info.fps) % span) + span) % span;
  // goToAndStop past the last frame shows nothing; stay a hair inside
  return info.inFrame + Math.min(f, span - 1e-3);
}
