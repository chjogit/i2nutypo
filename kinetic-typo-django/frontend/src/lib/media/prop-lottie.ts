import lottie from "lottie-web/build/player/lottie_light_canvas";
import type { AnimationConfigWithData, AnimationItem } from "lottie-web";
import type { PropAsset } from "@/types/project";
import type { LoadedImage } from "@/lib/render/looks/illustration";
import { lottieFrameAt, readLottie, type LottieInfo } from "@/lib/props/lottie-data";
import { propVideoTime } from "./prop-video";

// Lottie illustrations: like a video illustration, the animation plays from
// each clip's start and loops. Each prop draws into its own canvas with the
// light canvas player (no expressions, so no eval), seeking to the exact frame
// for the song time, so the preview and the export show the same picture.

/** Long side of the canvas a Lottie is drawn into, in px. */
const LOTTIE_PX = 1280;

interface Player {
  url: string;
  info: LottieInfo;
  canvas: HTMLCanvasElement;
  anim: AnimationItem;
}

const players = new Map<string, Player>();
const loading = new Map<string, Promise<Player | null>>();

function drawSize(info: LottieInfo): { w: number; h: number } {
  const k = LOTTIE_PX / Math.max(info.width, info.height);
  return { w: Math.max(1, Math.round(info.width * k)), h: Math.max(1, Math.round(info.height * k)) };
}

/**
 * A player for a Lottie's JSON, once it can draw. lottie-web prepares the data
 * off the main thread, so nothing is drawn before its DOMLoaded event.
 */
export async function createLottiePlayer(
  data: unknown,
): Promise<{ info: LottieInfo; canvas: HTMLCanvasElement; anim: AnimationItem } | null> {
  const info = readLottie(data);
  if (!info) return null;
  const { w, h } = drawSize(info);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const context = canvas.getContext("2d");
  if (!context) return null;
  // No container: with one, the player sizes the canvas from the (detached) element, which is 0 px
  const config: Omit<AnimationConfigWithData<"canvas">, "container"> = {
    renderer: "canvas",
    loop: false,
    autoplay: false,
    animationData: data,
    rendererSettings: { context, clearCanvas: true, preserveAspectRatio: "xMidYMid meet" },
  };
  const anim = lottie.loadAnimation(config as AnimationConfigWithData<"canvas">);
  const ok = await new Promise<boolean>((resolve) => {
    if (anim.isLoaded) return resolve(true);
    const timer = setTimeout(() => resolve(false), 15000);
    anim.addEventListener("DOMLoaded", () => {
      clearTimeout(timer);
      resolve(true);
    });
    anim.addEventListener("data_failed", () => {
      clearTimeout(timer);
      resolve(false);
    });
  });
  if (!ok) {
    anim.destroy();
    return null;
  }
  return { info, canvas, anim };
}

/** Draws the Lottie at `local` seconds into its loop and returns the canvas. */
export function drawLottieAt(
  p: { info: LottieInfo; canvas: HTMLCanvasElement; anim: AnimationItem },
  local: number,
): LoadedImage {
  p.anim.goToAndStop(lottieFrameAt(p.info, local), true);
  return { source: p.canvas, width: p.canvas.width, height: p.canvas.height };
}

/** Starts reading a Lottie prop's JSON; resolves once it can draw (null if it cannot). */
export function loadLottie(p: PropAsset): Promise<Player | null> {
  const have = players.get(p.id);
  if (have && have.url === p.objectUrl) return Promise.resolve(have);
  const key = `${p.id}|${p.objectUrl}`;
  let job = loading.get(key);
  if (!job) {
    job = fetch(p.objectUrl)
      .then((r) => r.json() as Promise<unknown>)
      .then(async (data) => {
        const made = await createLottiePlayer(data);
        if (!made) return null;
        players.get(p.id)?.anim.destroy();
        const player = { url: p.objectUrl, ...made };
        players.set(p.id, player);
        return player;
      })
      .catch(() => null)
      .finally(() => loading.delete(key));
    loading.set(key, job);
  }
  return job;
}

/** Adds this frame of every Lottie illustration on screen to `frames`, by prop id. */
export function addLottieFrames(
  frames: Map<string, LoadedImage>,
  props: readonly PropAsset[],
  t: number,
): Map<string, LoadedImage> {
  const live = new Set<string>();
  for (const p of props) {
    if (!p.lottie || !p.onTimeline) continue;
    live.add(p.id);
    const player = players.get(p.id);
    if (!player || player.url !== p.objectUrl) {
      void loadLottie(p);
      continue;
    }
    const local = propVideoTime(p.clips, player.info.duration, t);
    if (local !== null) frames.set(p.id, drawLottieAt(player, local));
  }
  // Props removed or taken off the timeline let go of their players
  for (const [id, player] of players) {
    if (live.has(id)) continue;
    player.anim.destroy();
    players.delete(id);
  }
  return frames;
}

/** Waits until every Lottie on the timeline can draw (for the export). */
export async function loadTimelineLotties(props: readonly PropAsset[]): Promise<void> {
  await Promise.all(props.filter((p) => p.lottie && p.onTimeline && p.clips.length > 0).map(loadLottie));
}

/** A still of a Lottie for lists and lanes, from a third of the way in (frame 0 is often empty). */
export async function lottiePoster(data: unknown, px = 96): Promise<string | null> {
  const made = await createLottiePlayer(data);
  if (!made) return null;
  try {
    drawLottieAt(made, made.info.duration / 3);
    const k = px / Math.max(made.canvas.width, made.canvas.height);
    const out = document.createElement("canvas");
    out.width = Math.max(1, Math.round(made.canvas.width * k));
    out.height = Math.max(1, Math.round(made.canvas.height * k));
    out.getContext("2d")?.drawImage(made.canvas, 0, 0, out.width, out.height);
    return out.toDataURL("image/png");
  } finally {
    made.anim.destroy();
  }
}
