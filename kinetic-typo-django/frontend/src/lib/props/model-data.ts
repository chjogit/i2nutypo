import type { ModelLayer } from "@/types/project";

// 3D model layers (GLB / glTF). This file holds the settings and the pose at
// a moment; drawing is in lib/media/prop-model.ts.

/** Biggest model file read. */
export const MAX_MODEL_BYTES = 50 * 1024 * 1024;
export const SPIN_RANGE = [-30, 30] as const;
export const TILT_RANGE = [-60, 60] as const;

export function defaultModel(poster: string, animDuration = 0): ModelLayer {
  // A model that moves by itself turns slowly instead of spinning over its own motion
  return animDuration > 0
    ? { poster, spin: 0, tilt: 10, float: 0, animDuration, anim: true }
    : { poster, spin: 6, tilt: 15, float: 0.3 };
}

const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));

export function clampModel(m: ModelLayer): ModelLayer {
  return {
    poster: m.poster,
    spin: clamp(Number.isFinite(m.spin) ? m.spin : 0, SPIN_RANGE),
    tilt: clamp(Number.isFinite(m.tilt) ? m.tilt : 0, TILT_RANGE),
    float: clamp(Number.isFinite(m.float) ? m.float : 0, [0, 1]),
    ...(m.animDuration && m.animDuration > 0 ? { animDuration: m.animDuration, anim: m.anim !== false } : {}),
  };
}

/** Where in the file's own animation the model is `local` seconds into its clip; null when it does not play one. */
export function modelAnimTime(m: Pick<ModelLayer, "animDuration" | "anim">, local: number): number | null {
  const d = m.animDuration ?? 0;
  if (d <= 0 || m.anim === false) return null;
  return ((local % d) + d) % d;
}

export interface ModelPose {
  /** Turn around the upright axis, radians. */
  yaw: number;
  /** Lean towards the viewer, radians. */
  pitch: number;
  /** Up-down offset as a share of the model's size. */
  lift: number;
}

/** Where the model is `local` seconds into its clip: turning steadily, floating on a 4 s breath. */
export function modelPose(m: Pick<ModelLayer, "spin" | "tilt" | "float">, local: number): ModelPose {
  return {
    yaw: (m.spin / 60) * local * 2 * Math.PI,
    pitch: (m.tilt * Math.PI) / 180,
    lift: 0.06 * m.float * Math.sin((local / 4) * 2 * Math.PI),
  };
}

/** True for file names the model loader reads. */
export const isModelFile = (name: string) => /\.(glb|gltf)$/i.test(name);
