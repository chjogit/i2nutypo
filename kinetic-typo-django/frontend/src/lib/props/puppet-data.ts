import type { BeatGrid, LyricLine, PuppetLayer, PuppetPart, PuppetRole } from "@/types/project";
import { hash01 } from "@/lib/render/looks/noise";

// Layered illustrations (PSD) whose parts move: the head nods, the eyes
// blink, the mouth moves while a word is sung, the hair sways. This file holds
// the settings, the guess of each part's role from its layer name, and the pose
// at a moment, all as pure functions of the song time. Reading the file and
// drawing are in lib/media/prop-puppet.ts.

/** Biggest PSD read. */
export const MAX_PUPPET_BYTES = 200 * 1024 * 1024;

/** True for file names the puppet loader reads. */
export const isPuppetFile = (name: string) => /\.psd$/i.test(name);

export const PUPPET_ROLES: readonly { id: PuppetRole; label: string }[] = [
  { id: "body", label: "몸·고정" },
  { id: "head", label: "머리" },
  { id: "eyesOpen", label: "눈(뜸)" },
  { id: "eyesClosed", label: "눈(감음)" },
  { id: "mouthClosed", label: "입(다묾)" },
  { id: "mouthOpen", label: "입(벌림)" },
  { id: "hairFront", label: "앞머리카락" },
  { id: "hairBack", label: "뒷머리카락" },
  { id: "off", label: "안 그림" },
];

const ROLE_IDS = new Set<string>(PUPPET_ROLES.map((r) => r.id));

/** Roles that turn with the head. */
export const HEAD_ROLES: ReadonlySet<PuppetRole> = new Set([
  "head",
  "eyesOpen",
  "eyesClosed",
  "mouthClosed",
  "mouthOpen",
  "hairFront",
  "hairBack",
]);

const CLOSED = /감|닫|close|shut|閉|つぶ|blink/i;
const OPEN = /벌|열|open|開|あ$|아$/i;
const EYE = /눈|eye|目|瞳|め$/i;
const MOUTH = /입|mouth|口|くち|lip/i;
const HAIR = /머리카락|앞머리|뒷머리|옆머리|hair|髪|bang|ponytail|포니|땋/i;
const BACK = /뒷|뒤|back|後|rear/i;
const HEAD = /얼굴|머리|head|face|顔|頭|かお|あたま/i;

/** The role a layer most likely plays, from its name (own name first, then its groups). */
export function guessRole(path: readonly string[], hidden: boolean): PuppetRole {
  const own = path[path.length - 1] ?? "";
  const all = [...path].reverse();
  const role = (name: string): PuppetRole | null => {
    // "눈썹" (eyebrow) is not an eye; it moves with the head
    if (/눈썹|brow|眉/i.test(name)) return "head";
    if (EYE.test(name)) return CLOSED.test(name) ? "eyesClosed" : "eyesOpen";
    if (MOUTH.test(name)) return OPEN.test(name) ? "mouthOpen" : "mouthClosed";
    if (HAIR.test(name)) return BACK.test(name) ? "hairBack" : "hairFront";
    if (HEAD.test(name)) return "head";
    return null;
  };
  // The layer's own name decides; a group name only when the layer's says nothing
  let found = role(own);
  if (!found) {
    for (const name of all.slice(1)) {
      found = role(name);
      if (found) break;
    }
  }
  // A layer hidden in the file is drawn only when it is a swap-in (closed eyes, open mouth)
  if (hidden && found !== "eyesClosed" && found !== "mouthOpen") return "off";
  return found ?? "body";
}

export function defaultPuppet(poster: string, parts: PuppetPart[]): PuppetLayer {
  return { poster, parts, nod: 0.5, blink: 0.5, talk: 0.7, sway: 0.4 };
}

const unit = (v: unknown, fallback: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback;

export function clampPuppet(p: PuppetLayer): PuppetLayer {
  return {
    poster: p.poster,
    parts: p.parts.map((x) => ({ name: x.name, role: ROLE_IDS.has(x.role) ? x.role : "body" })),
    nod: unit(p.nod, 0.5),
    blink: unit(p.blink, 0.5),
    talk: unit(p.talk, 0.7),
    sway: unit(p.sway, 0.4),
  };
}

/** A puppet read back from storage, or undefined when it is not one. */
export function sanitizePuppet(raw: unknown): PuppetLayer | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  if (typeof r.poster !== "string" || !Array.isArray(r.parts)) return undefined;
  const parts: PuppetPart[] = [];
  for (const x of r.parts as unknown[]) {
    if (!x || typeof x !== "object") return undefined;
    const part = x as Record<string, unknown>;
    if (typeof part.name !== "string") return undefined;
    parts.push({
      name: part.name,
      role: (ROLE_IDS.has(String(part.role)) ? part.role : "body") as PuppetRole,
    });
  }
  return clampPuppet({
    poster: r.poster,
    parts,
    nod: r.nod as number,
    blink: r.blink as number,
    talk: r.talk as number,
    sway: r.sway as number,
  });
}

// ---------------------------------------------------------------- motion

/**
 * How shut the eyes are at t, 0..1. Blinks come at irregular times picked
 * from the seed: one in each slot of 2.5 s (blink 1) to 7 s (blink near 0),
 * sometimes twice in a row.
 */
export function blinkAt(t: number, seed: number, rate: number): number {
  if (rate <= 0 || t < 0) return 0;
  const slot = 7 - 4.5 * Math.min(1, rate);
  const k = Math.floor(t / slot);
  let shut = 0;
  // A blink can start late in the slot before and still be going
  for (const n of [k - 1, k]) {
    if (n < 0) continue;
    const at = n * slot + hash01(seed, n) * (slot - 0.6);
    const starts = hash01(seed + 7, n) < 0.2 ? [at, at + 0.3] : [at];
    for (const s of starts) shut = Math.max(shut, blinkShape(t - s));
  }
  return shut;
}

/** One blink: shuts in 60 ms, holds 40 ms, opens by 180 ms. */
function blinkShape(d: number): number {
  if (d < 0 || d > 0.18) return 0;
  if (d < 0.06) return d / 0.06;
  if (d < 0.1) return 1;
  return 1 - (d - 0.1) / 0.08;
}

const SYLLABLE = /[\p{L}\p{N}]/u;

/** Rough syllable count: every Hangul / kana / kanji character, a Latin word every 2.5 letters. */
function syllables(text: string): number {
  let cjk = 0;
  let latin = 0;
  for (const ch of text) {
    if (!SYLLABLE.test(ch)) continue;
    if (/[぀-ヿ㐀-鿿가-힯]/.test(ch)) cjk++;
    else latin++;
  }
  return Math.max(1, cjk + Math.round(latin / 2.5));
}

/**
 * How open the mouth is at t, 0..1: it opens and shuts once per syllable of
 * the word being sung, at most 7 times a second, and stays shut between words.
 */
export function mouthAt(lines: readonly LyricLine[], t: number): number {
  let open = 0;
  for (const line of lines) {
    if (t < line.startTime || t >= line.endTime) continue;
    const local = t - line.startTime;
    for (const w of line.words) {
      if (local < w.startOffset || local >= w.endOffset) continue;
      const dur = Math.max(0.05, w.endOffset - w.startOffset);
      let phase: number;
      if (w.chars && w.chars.length > 1) {
        // Timed character by character: one flap per character, on its own beat
        let i = 0;
        while (i + 1 < w.chars.length && w.chars[i + 1] <= local) i++;
        const from = w.chars[i];
        const to = i + 1 < w.chars.length ? w.chars[i + 1] : w.endOffset;
        phase = i + Math.min(1, (local - from) / Math.max(0.05, to - from));
      } else {
        const count = Math.min(syllables(w.text), Math.max(1, Math.round(dur * 7)));
        phase = ((local - w.startOffset) / dur) * count;
      }
      const f = phase - Math.floor(phase);
      open = Math.max(open, Math.pow(Math.sin(Math.PI * f), 0.7));
    }
  }
  return open;
}

/** Index of the last beat at or before t (-1 when none). */
function lastBeat(times: readonly number[], t: number): number {
  let lo = 0;
  let hi = times.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (times[mid] <= t) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found;
}

/**
 * The head's dip on the beat at t, 0..1: down in 60 ms, back up over about
 * 0.4 s. Fast songs nod every other beat so the head does not bob frantically.
 */
export function beatNod(t: number, beats: BeatGrid | null, bpm: number): number {
  let since: number;
  if (beats && beats.times.length > 0) {
    const every = beats.bpm > 110 ? 2 : 1;
    let i = lastBeat(beats.times, t);
    if (i < 0) return 0;
    // Nod on the bar's strong beats first
    while (i >= 0 && (((i - beats.downbeat) % every) + every) % every !== 0) i--;
    if (i < 0) return 0;
    since = t - beats.times[i];
  } else {
    if (!(bpm > 0)) return 0;
    const period = (60 / bpm) * (bpm > 110 ? 2 : 1);
    since = ((t % period) + period) % period;
  }
  if (since < 0.06) return since / 0.06;
  return Math.exp(-(since - 0.06) * 7);
}

export interface PuppetMotionInput {
  lines: readonly LyricLine[];
  beats: BeatGrid | null;
  bpm: number;
  /** "진동 모두 끄기": no nod, breath or sway. */
  still: boolean;
  /** Differs per layer so two puppets do not blink together. */
  seed: number;
}

export interface PuppetPose {
  /** Head turn around the neck, degrees (positive leans right). */
  headDeg: number;
  /** Head drop as a share of the picture's height. */
  headDrop: number;
  /** Body stretch for breathing, a share (0.004 = 0.4 % taller). */
  breath: number;
  /** 0 open .. 1 shut. */
  eyes: number;
  /** 0 shut .. 1 open. */
  mouth: number;
  /** Turn of hair part n around its top, degrees. */
  hairDeg: (n: number, back: boolean) => number;
}

/** Where every part is `t` seconds into the song. */
export function puppetPose(p: PuppetLayer, t: number, input: PuppetMotionInput): PuppetPose {
  const nod = input.still ? 0 : p.nod;
  const sway = input.still ? 0 : p.sway;
  const dip = nod > 0 ? beatNod(t, input.beats, input.bpm) : 0;
  const drift = Math.sin(t * 0.9 + input.seed) * 1.4 + Math.sin(t * 0.37 + input.seed * 2) * 0.8;
  const headDeg = nod * (drift + dip * 2.5);
  return {
    headDeg,
    headDrop: nod * 0.008 * dip,
    breath: nod * 0.005 * (0.5 + 0.5 * Math.sin((t / 3.6) * 2 * Math.PI + input.seed)),
    eyes: blinkAt(t, input.seed, p.blink),
    mouth: p.talk > 0 ? Math.min(1, mouthAt(input.lines, t) * (0.4 + 0.6 * p.talk)) : 0,
    hairDeg: (n, back) =>
      sway * (3.5 * Math.sin(t * 1.7 + n * 0.6 + (back ? 1.2 : 0)) + 1.5 * Math.sin(t * 3.1 + n)) -
      headDeg * 0.4,
  };
}
