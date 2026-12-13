import type { PropAsset } from "@/types/project";
import type { LoadedImage } from "@/lib/render/looks/illustration";
import type { ModelPlayer } from "./model-engine";

export { MODEL_PX } from "./model-size";

// 3D model illustrations. three.js is big, so it lives in model-engine.ts and
// is fetched the first time a model is added or shown; projects without a
// model never load it. Until it arrives a model is simply not drawn yet.

type Engine = typeof import("./model-engine");
let engineJob: Promise<Engine> | null = null;
let engine: Engine | null = null;

/** The three.js part, fetched once. */
export function loadModelEngine(): Promise<Engine> {
  engineJob ??= import("./model-engine").then((m) => (engine = m));
  return engineJob;
}

/** A still of a model for lists and lanes, and how long its own animation runs (0 without). */
export async function modelInfo(url: string, px = 96): Promise<{ poster: string; animDuration: number }> {
  return (await loadModelEngine()).modelInfo(url, px);
}

const players = new Map<string, { url: string; player: ModelPlayer }>();
const loading = new Map<string, Promise<ModelPlayer | null>>();

/** Starts reading a model prop's file; resolves once it can draw (null if it cannot). */
export function loadModel(p: PropAsset): Promise<ModelPlayer | null> {
  const have = players.get(p.id);
  if (have && have.url === p.objectUrl) return Promise.resolve(have.player);
  const key = `${p.id}|${p.objectUrl}`;
  let job = loading.get(key);
  if (!job) {
    job = loadModelEngine()
      .then((e) => e.createModelPlayer(p.objectUrl))
      .then((player) => {
        players.get(p.id)?.player.dispose();
        players.set(p.id, { url: p.objectUrl, player });
        return player;
      })
      .catch(() => null)
      .finally(() => loading.delete(key));
    loading.set(key, job);
  }
  return job;
}

/** The clip a model is on at song time t, and how far into it. */
function localTime(p: PropAsset, t: number): number | null {
  const c = p.clips.find((x) => t >= x.start && t < x.end);
  return c ? t - c.start : null;
}

/** Adds this frame of every 3D model on screen to `frames`, by prop id. */
export function addModelFrames(
  frames: Map<string, LoadedImage>,
  props: readonly PropAsset[],
  t: number,
): Map<string, LoadedImage> {
  const live = new Set<string>();
  for (const p of props) {
    if (!p.model || !p.onTimeline) continue;
    live.add(p.id);
    const have = players.get(p.id);
    if (!have || have.url !== p.objectUrl || !engine) {
      void loadModel(p);
      continue;
    }
    const local = localTime(p, t);
    if (local !== null) frames.set(p.id, engine.drawModelAt(have.player, p.model, local));
  }
  // Props removed or taken off the timeline let go of their scenes
  for (const [id, have] of players) {
    if (live.has(id)) continue;
    have.player.dispose();
    players.delete(id);
  }
  return frames;
}

/** Waits until every model on the timeline can draw (for the export). */
export async function loadTimelineModels(props: readonly PropAsset[]): Promise<void> {
  await Promise.all(props.filter((p) => p.model && p.onTimeline && p.clips.length > 0).map(loadModel));
}
