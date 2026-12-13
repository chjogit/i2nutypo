import type { Layer, Psd } from "ag-psd";
import type { PropAsset, PuppetLayer, PuppetPart } from "@/types/project";
import type { LoadedImage } from "@/lib/render/looks/illustration";
import {
  HEAD_ROLES,
  defaultPuppet,
  guessRole,
  puppetPose,
  type PuppetMotionInput,
} from "@/lib/props/puppet-data";

// Layered illustrations (PSD): the file is read in the browser (ag-psd, loaded
// only when a PSD is opened) into one picture per part, and every frame the
// parts are put together again in their pose for the song time, so the
// preview and the export show the same picture.

/** Long side the parts are kept at, in px. */
const PUPPET_PX = 1600;

interface RigPart {
  canvas: HTMLCanvasElement;
  /** Box in the picture, px at the kept size. */
  x: number;
  y: number;
  w: number;
  h: number;
  blend: GlobalCompositeOperation;
  opacity: number;
}

interface Rig {
  width: number;
  height: number;
  parts: RigPart[];
}

interface Player {
  url: string;
  rig: Rig;
  canvas: HTMLCanvasElement;
  seed: number;
}

/** What reading a PSD gives: the rig, and each part's name and whether the file hides it. */
export interface ReadPuppet {
  rig: Rig;
  parts: { name: string; hidden: boolean }[];
}

const players = new Map<string, Player>();
const loading = new Map<string, Promise<Player | null>>();

const BLENDS: Record<string, GlobalCompositeOperation> = {
  multiply: "multiply",
  screen: "screen",
  overlay: "overlay",
  darken: "darken",
  lighten: "lighten",
  "color dodge": "color-dodge",
  "color burn": "color-burn",
  "hard light": "hard-light",
  "soft light": "soft-light",
  difference: "difference",
  exclusion: "exclusion",
  hue: "hue",
  saturation: "saturation",
  color: "color",
  luminosity: "luminosity",
  "linear dodge": "lighter",
};

const blendOf = (mode: string | undefined): GlobalCompositeOperation => BLENDS[mode ?? ""] ?? "source-over";

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, w);
  c.height = Math.max(1, h);
  return c;
}

interface Leaf {
  name: string;
  hidden: boolean;
  part: RigPart;
}

/** The layer's picture at the kept scale, as a part. */
function partOf(layer: Layer, k: number, opacity: number): RigPart | null {
  const src = layer.canvas;
  if (!src || src.width === 0 || src.height === 0) return null;
  const x = Math.floor((layer.left ?? 0) * k);
  const y = Math.floor((layer.top ?? 0) * k);
  const w = Math.max(1, Math.ceil(src.width * k));
  const h = Math.max(1, Math.ceil(src.height * k));
  const canvas = makeCanvas(w, h);
  canvas.getContext("2d")?.drawImage(src, 0, 0, w, h);
  return { canvas, x, y, w, h, blend: blendOf(layer.blendMode), opacity: (layer.opacity ?? 1) * opacity };
}

/** Lays a clipping layer onto its base part, kept inside the base's own pixels. */
function clipOnto(base: RigPart, layer: Layer, k: number): void {
  const piece = partOf(layer, k, 1);
  const ctx = base.canvas.getContext("2d");
  if (!piece || !ctx) return;
  const tmp = makeCanvas(base.w, base.h);
  const t = tmp.getContext("2d");
  if (!t) return;
  t.drawImage(piece.canvas, piece.x - base.x, piece.y - base.y);
  t.globalCompositeOperation = "destination-in";
  t.drawImage(base.canvas, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = piece.blend;
  ctx.globalAlpha = piece.opacity;
  ctx.drawImage(tmp, 0, 0);
  ctx.restore();
  tmp.width = 0;
  piece.canvas.width = 0;
}

/** Every drawable layer from the bottom up, clipping layers merged into the one they clip to. */
function leaves(
  layers: readonly Layer[],
  k: number,
  path: string[],
  hidden: boolean,
  opacity: number,
): Leaf[] {
  const out: Leaf[] = [];
  let base: Leaf | null = null;
  for (const layer of layers) {
    const name = (layer.name ?? "").trim() || "레이어";
    const off = hidden || !!layer.hidden;
    if (layer.children) {
      out.push(...leaves(layer.children, k, [...path, name], off, opacity * (layer.opacity ?? 1)));
      base = null;
      continue;
    }
    if (layer.clipping && base) {
      if (!layer.hidden) clipOnto(base.part, layer, k);
      continue;
    }
    const part = partOf(layer, k, opacity);
    if (!part) {
      base = null;
      continue;
    }
    base = { name: [...path, name].join("/"), hidden: off, part };
    out.push(base);
  }
  return out;
}

/** Reads a PSD's layers (in this browser). Throws when it is not a PSD with layers. */
export async function readPuppetFile(data: ArrayBuffer): Promise<ReadPuppet> {
  const { readPsd } = await import("ag-psd");
  const psd: Psd = readPsd(data, {
    skipThumbnail: true,
    skipCompositeImageData: true,
    skipLinkedFilesData: true,
  });
  const k = Math.min(1, PUPPET_PX / Math.max(psd.width, psd.height));
  const found = leaves(psd.children ?? [], k, [], false, 1);
  if (found.length === 0) throw new Error("no layers");
  return {
    rig: {
      width: Math.max(1, Math.round(psd.width * k)),
      height: Math.max(1, Math.round(psd.height * k)),
      parts: found.map((l) => l.part),
    },
    parts: found.map((l) => ({ name: l.name, hidden: l.hidden })),
  };
}

/** A whole puppet's settings for a freshly read file, with each part's role guessed from its name. */
export function newPuppet(read: ReadPuppet): PuppetLayer {
  const parts: PuppetPart[] = read.parts.map((p) => ({
    name: p.name,
    role: guessRole(p.name.split("/"), p.hidden),
  }));
  const puppet = defaultPuppet("", parts);
  const still = makeCanvas(read.rig.width, read.rig.height);
  drawPuppet(still, read.rig, puppet, 0, { lines: [], beats: null, bpm: 0, still: true, seed: 0 });
  const k = 96 / Math.max(still.width, still.height);
  const small = makeCanvas(Math.round(still.width * k), Math.round(still.height * k));
  small.getContext("2d")?.drawImage(still, 0, 0, small.width, small.height);
  const poster = small.toDataURL("image/png");
  still.width = 0;
  small.width = 0;
  return { ...puppet, poster };
}

interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

function unionOf(parts: readonly RigPart[]): Box | null {
  if (parts.length === 0) return null;
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const p of parts) {
    b.x0 = Math.min(b.x0, p.x);
    b.y0 = Math.min(b.y0, p.y);
    b.x1 = Math.max(b.x1, p.x + p.w);
    b.y1 = Math.max(b.y1, p.y + p.h);
  }
  return b;
}

/** Scales a part vertically about a line `anchor` (0 top .. 1 bottom) of its own box. */
function squashY(ctx: CanvasRenderingContext2D, p: RigPart, sy: number, anchor: number): void {
  const ay = p.y + p.h * anchor;
  ctx.translate(0, ay);
  ctx.scale(1, sy);
  ctx.translate(0, -ay);
}

/** Puts the parts together in their pose at `t` onto `out` (sized to the rig). */
export function drawPuppet(
  out: HTMLCanvasElement,
  rig: Rig,
  puppet: PuppetLayer,
  t: number,
  input: PuppetMotionInput,
): void {
  const ctx = out.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, out.width, out.height);
  const n = Math.min(rig.parts.length, puppet.parts.length);
  const roleOf = (i: number) => puppet.parts[i].role;
  const has = (role: string) => puppet.parts.slice(0, n).some((p) => p.role === role);
  const pose = puppetPose(puppet, t, input);
  // The neck: just above the bottom middle of the face parts
  const face = unionOf(
    rig.parts
      .slice(0, n)
      .filter((_, i) => ["head", "eyesOpen", "eyesClosed", "mouthClosed", "mouthOpen"].includes(roleOf(i))),
  );
  const pivot = face ? { x: (face.x0 + face.x1) / 2, y: face.y1 - (face.y1 - face.y0) * 0.08 } : null;
  const closedEyes = has("eyesClosed");
  const openMouth = has("mouthOpen");
  const shutMouth = has("mouthClosed");
  let hairNo = 0;
  // Breathing stretches the whole figure from its feet
  ctx.translate(0, rig.height);
  ctx.scale(1, 1 + pose.breath);
  ctx.translate(0, -rig.height);
  for (let i = 0; i < n; i++) {
    const role = roleOf(i);
    const p = rig.parts[i];
    if (role === "off") continue;
    if (role === "eyesClosed" && pose.eyes < 0.5) continue;
    if (role === "eyesOpen" && closedEyes && pose.eyes >= 0.5) continue;
    if (role === "mouthOpen" && shutMouth && pose.mouth <= 0.35) continue;
    if (role === "mouthClosed" && openMouth && pose.mouth > 0.35) continue;
    ctx.save();
    if (pivot && HEAD_ROLES.has(role)) {
      ctx.translate(pivot.x, pivot.y + pose.headDrop * rig.height);
      ctx.rotate((pose.headDeg * Math.PI) / 180);
      ctx.translate(-pivot.x, -pivot.y);
    }
    if (role === "hairFront" || role === "hairBack") {
      const deg = pose.hairDeg(hairNo++, role === "hairBack");
      const top = { x: p.x + p.w / 2, y: p.y };
      ctx.translate(top.x, top.y);
      ctx.rotate((deg * Math.PI) / 180);
      ctx.translate(-top.x, -top.y);
    }
    // With no closed-eye layer the open eyes squash shut; with one mouth layer it stretches open
    if (role === "eyesOpen" && !closedEyes && pose.eyes > 0) squashY(ctx, p, 1 - 0.9 * pose.eyes, 0.55);
    if (role === "mouthOpen" && !shutMouth) squashY(ctx, p, 0.15 + 0.85 * pose.mouth, 0);
    if (role === "mouthClosed" && !openMouth && pose.mouth > 0) squashY(ctx, p, 1 + 0.6 * pose.mouth, 0.2);
    ctx.globalCompositeOperation = p.blend;
    ctx.globalAlpha = p.opacity;
    ctx.drawImage(p.canvas, p.x, p.y, p.w, p.h);
    ctx.restore();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

/** A small number from the prop id, so two puppets blink and sway apart. */
function seedOf(id: string): number {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return h;
}

function freeRig(rig: Rig): void {
  for (const p of rig.parts) p.canvas.width = 0;
}

function keep(id: string, url: string, rig: Rig): Player {
  const old = players.get(id);
  if (old && old.rig !== rig) {
    freeRig(old.rig);
    old.canvas.width = 0;
  }
  const player = { url, rig, canvas: makeCanvas(rig.width, rig.height), seed: seedOf(id) };
  players.set(id, player);
  return player;
}

/** Keeps a rig just read from an upload, so it is not read a second time. */
export function rememberPuppet(id: string, url: string, rig: Rig): void {
  keep(id, url, rig);
}

/** Starts reading a puppet prop's PSD; resolves once it can draw (null if it cannot). */
export function loadPuppet(p: PropAsset): Promise<Player | null> {
  const have = players.get(p.id);
  if (have && have.url === p.objectUrl) return Promise.resolve(have);
  const key = `${p.id}|${p.objectUrl}`;
  let job = loading.get(key);
  if (!job) {
    job = fetch(p.objectUrl)
      .then((r) => r.arrayBuffer())
      .then(readPuppetFile)
      .then((read) => keep(p.id, p.objectUrl, read.rig))
      .catch(() => null)
      .finally(() => loading.delete(key));
    loading.set(key, job);
  }
  return job;
}

/** Adds this frame of every layered illustration on the timeline to `frames`, by prop id. */
export function addPuppetFrames(
  frames: Map<string, LoadedImage>,
  props: readonly PropAsset[],
  t: number,
  input: Omit<PuppetMotionInput, "seed">,
): Map<string, LoadedImage> {
  const live = new Set<string>();
  for (const p of props) {
    if (!p.puppet || !p.onTimeline) continue;
    live.add(p.id);
    const player = players.get(p.id);
    if (!player || player.url !== p.objectUrl) {
      void loadPuppet(p);
      continue;
    }
    if (!p.clips.some((c) => t >= c.start && t < c.end)) continue;
    drawPuppet(player.canvas, player.rig, p.puppet, t, { ...input, seed: player.seed });
    frames.set(p.id, { source: player.canvas, width: player.canvas.width, height: player.canvas.height });
  }
  // Props removed or taken off the timeline let go of their parts
  for (const [id, player] of players) {
    if (live.has(id)) continue;
    freeRig(player.rig);
    player.canvas.width = 0;
    players.delete(id);
  }
  return frames;
}

/** Waits until every layered illustration on the timeline can draw (for the export). */
export async function loadTimelinePuppets(props: readonly PropAsset[]): Promise<void> {
  await Promise.all(props.filter((p) => p.puppet && p.onTimeline && p.clips.length > 0).map(loadPuppet));
}
