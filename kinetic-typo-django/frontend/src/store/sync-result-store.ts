import { create } from "zustand";

// Which lines speech recognition confirmed (90%+ of a line's sounds heard
// where it was put), kept after its times are applied so the character
// alignment can hold those lines in place. Not saved: it belongs to this
// song and these lyrics, and is dropped when either changes.

interface SyncResultState {
  /** The song and lyrics the confirmation was made for. */
  objectUrl: string | null;
  lyricsKey: string;
  confirmed: ReadonlySet<number>;
  setConfirmed: (objectUrl: string, lyricsKey: string, confirmed: Iterable<number>) => void;
}

/** What the confirmation is tied to: the text of every line, in order. */
export const lyricsKeyOf = (lines: readonly { cleanText: string }[]): string =>
  lines.map((l) => l.cleanText).join("\n");

export const useSyncResultStore = create<SyncResultState>((set) => ({
  objectUrl: null,
  lyricsKey: "",
  confirmed: new Set(),
  setConfirmed: (objectUrl, lyricsKey, confirmed) =>
    set({ objectUrl, lyricsKey, confirmed: new Set(confirmed) }),
}));

/** The confirmed line indices for this song and these lyrics, or null when none are known. */
export function confirmedLinesFor(
  objectUrl: string,
  lines: readonly { cleanText: string }[],
): ReadonlySet<number> | null {
  const s = useSyncResultStore.getState();
  return s.objectUrl === objectUrl && s.lyricsKey === lyricsKeyOf(lines) ? s.confirmed : null;
}
