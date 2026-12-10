import { describe, expect, it } from "vitest";
import { confirmedLinesFor, lyricsKeyOf, useSyncResultStore } from "../sync-result-store";

describe("confirmed lines", () => {
  const lines = [{ cleanText: "첫 줄" }, { cleanText: "둘째 줄" }];
  it("belong to the song and lyrics they were found for", () => {
    useSyncResultStore.getState().setConfirmed("blob:a", lyricsKeyOf(lines), [1]);
    expect([...(confirmedLinesFor("blob:a", lines) ?? [])]).toEqual([1]);
    expect(confirmedLinesFor("blob:b", lines)).toBeNull();
    expect(confirmedLinesFor("blob:a", [...lines, { cleanText: "새 줄" }])).toBeNull();
  });
});
