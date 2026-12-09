import { applyPalette, GIFEncoder, quantize } from "gifenc";
import type { Project } from "@/types/project";
import { CANVAS_SIZE } from "@/lib/render/canvas-size";

// Animated GIF of the video, made in this browser with gifenc. A GIF has no
// sound and at most 256 colors a frame, and grows fast, so it is offered at
// small sizes and low frame rates.

/** Short side of a GIF, in px. */
export type GifSize = 360 | 480;
export const GIF_SIZES: readonly GifSize[] = [360, 480];
export type GifFps = 10 | 15 | 20;
export const GIF_FPS: readonly GifFps[] = [10, 15, 20];

/** Pixel size of a GIF of this frame shape: the short side becomes `short`, both sides even. */
export function gifSize(aspect: Project["style"]["aspectRatio"], short: GifSize) {
  const base = CANVAS_SIZE[aspect];
  const scale = short / Math.min(base.width, base.height);
  const even = (n: number) => Math.round((n * scale) / 2) * 2;
  return { width: even(base.width), height: even(base.height), scale, base };
}

/**
 * How long frame `i` shows, in ms. A GIF counts in hundredths of a second,
 * so each frame gets the rounding of where it ends minus where it starts and
 * the whole GIF keeps the song's time (15 fps: 70, 60, 70 ...).
 */
export function gifDelayMs(i: number, fps: number): number {
  const cs = (n: number) => Math.round((n * 100) / fps);
  return (cs(i + 1) - cs(i)) * 10;
}

export interface GifWriter {
  /** Adds a frame from canvas pixels, shown for `delayMs`. */
  add(rgba: Uint8ClampedArray, delayMs: number): void;
  finish(): Blob;
}

/** A looping GIF built frame by frame, each frame with its own 256-color palette. */
export function createGifWriter(width: number, height: number): GifWriter {
  const gif = GIFEncoder();
  return {
    add(rgba, delayMs) {
      const palette = quantize(rgba, 256, { format: "rgb565" });
      const index = applyPalette(rgba, palette, "rgb565");
      gif.writeFrame(index, width, height, { palette, delay: delayMs, repeat: 0 });
    },
    finish() {
      gif.finish();
      const bytes = gif.bytes();
      return new Blob([bytes.slice().buffer as ArrayBuffer], { type: "image/gif" });
    },
  };
}
