import { create } from "zustand";
import type { Project } from "@/types/project";
import { reparse, useProjectStore, type ProjectStore } from "./project-store";

/**
 * Undo and redo for the project's own work: lyrics with their times and line
 * styles, the whole style (themes, theme and prop clips, transitions,
 * adjustment layers, illustration cues), effects, sync, subtitles, beats and
 * the clips of each prop. The song, images and background video are files the
 * person picks again, so they stay as they are.
 *
 * Every change to the project store is watched. Changes that follow each other
 * within SETTLE_MS (a slider drag, a clip being pulled, typing) become one
 * step, so one undo takes back the whole gesture.
 */

/** The parts one step puts back. Props keep only their clips and timeline flag. */
type Snapshot = Pick<Project, "lyricsText" | "style" | "fx" | "sync" | "subtitles" | "beats" | "props">;

export const HISTORY_LIMIT = 100;
export const SETTLE_MS = 400;

const TRACKED = ["lyricsText", "style", "fx", "sync", "subtitles", "beats", "props"] as const;

const snap = (s: ProjectStore): Snapshot => ({
  lyricsText: s.lyricsText,
  style: s.style,
  fx: s.fx,
  sync: s.sync,
  subtitles: s.subtitles,
  beats: s.beats,
  props: s.props,
});

const changed = (a: Snapshot, b: Snapshot) => TRACKED.some((k) => a[k] !== b[k]);

/** Compared by value once a step settles: a slider pulled away and back made new objects but no change. */
const differs = (a: Snapshot, b: Snapshot) =>
  TRACKED.some((k) => a[k] !== b[k] && JSON.stringify(a[k]) !== JSON.stringify(b[k]));

interface HistoryState {
  canUndo: boolean;
  canRedo: boolean;
}

/** Whether the buttons can be pressed; the steps themselves live outside React. */
export const useHistoryStore = create<HistoryState>(() => ({ canUndo: false, canRedo: false }));

let past: Snapshot[] = [];
let future: Snapshot[] = [];
/** The project as it was before the change that is still settling. */
let pendingBefore: Snapshot | null = null;
let settleTimer: ReturnType<typeof setTimeout> | null = null;
/** Set while undo, redo or loading a saved project writes to the store. */
let quiet = false;
let last: Snapshot | null = null;

function publish() {
  const canUndo = past.length > 0 || pendingBefore !== null;
  const canRedo = future.length > 0;
  const cur = useHistoryStore.getState();
  if (cur.canUndo !== canUndo || cur.canRedo !== canRedo) useHistoryStore.setState({ canUndo, canRedo });
}

/** Ends the step that is still settling and puts it on the undo list. */
function settle() {
  if (settleTimer) clearTimeout(settleTimer);
  settleTimer = null;
  if (!pendingBefore) return;
  const now = snap(useProjectStore.getState());
  // Dragged away and back to where it started: nothing to undo
  if (differs(pendingBefore, now)) {
    past.push(pendingBefore);
    if (past.length > HISTORY_LIMIT) past.shift();
    future = [];
  }
  pendingBefore = null;
  publish();
}

function record(prev: Snapshot) {
  if (!pendingBefore) {
    pendingBefore = prev;
    // A new change after an undo drops what could have been redone
    future = [];
  }
  if (settleTimer) clearTimeout(settleTimer);
  settleTimer = setTimeout(settle, SETTLE_MS);
  publish();
}

/**
 * Props removed since the snapshot had their files released, so they are not
 * brought back; props added since then stay. For the rest, the snapshot's
 * clips and timeline flag come back.
 */
/** A made layer's look and picture size (or a 3D model's turn settings) come back with its clips. */
const madeOf = (p: Snapshot["props"][number]) =>
  p.made ? { made: p.made, width: p.width, height: p.height } : p.model ? { model: p.model } : {};

function mergeProps(saved: Snapshot["props"], current: ProjectStore["props"]): ProjectStore["props"] {
  const byId = new Map(saved.map((p) => [p.id, p]));
  return current.map((p) => {
    const old = byId.get(p.id);
    return old ? { ...p, clips: old.clips, onTimeline: old.onTimeline, ...madeOf(old) } : p;
  });
}

function apply(target: Snapshot) {
  const s = useProjectStore.getState();
  quiet = true;
  try {
    useProjectStore.setState({
      lyricsText: target.lyricsText,
      style: target.style,
      fx: target.fx,
      sync: target.sync,
      subtitles: target.subtitles,
      beats: target.beats,
      props: mergeProps(target.props, s.props),
      lines: reparse({ lyricsText: target.lyricsText, duration: s.duration, sync: target.sync }),
    });
  } finally {
    quiet = false;
  }
  last = snap(useProjectStore.getState());
}

/** Takes back the last step. Returns false when there was nothing to undo. */
export function undo(): boolean {
  settle();
  const prev = past.pop();
  if (!prev) return false;
  future.push(snap(useProjectStore.getState()));
  apply(prev);
  publish();
  return true;
}

/** Does again the step that was last undone. */
export function redo(): boolean {
  settle();
  const next = future.pop();
  if (!next) return false;
  past.push(snap(useProjectStore.getState()));
  apply(next);
  publish();
  return true;
}

/** Forgets every step, e.g. once a saved project has loaded. */
export function clearHistory() {
  if (settleTimer) clearTimeout(settleTimer);
  settleTimer = null;
  past = [];
  future = [];
  pendingBefore = null;
  last = snap(useProjectStore.getState());
  publish();
}

let started = false;

/**
 * Starts watching the project store. Loading the saved project is not a step:
 * history starts empty once it has loaded.
 */
export function startHistory() {
  if (started) return;
  started = true;
  last = snap(useProjectStore.getState());
  const persist = useProjectStore.persist;
  persist?.onHydrate(() => {
    quiet = true;
  });
  persist?.onFinishHydration(() => {
    quiet = false;
    clearHistory();
  });
  useProjectStore.subscribe((state) => {
    const now = snap(state);
    const prev = last ?? now;
    last = now;
    if (quiet || !changed(prev, now)) return;
    record(prev);
  });
}
