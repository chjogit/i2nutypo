import { beforeEach, describe, expect, it } from "vitest";
import { toEditableLyrics } from "@/lib/lyrics/parse";
import { useProjectStore } from "../project-store";

const LRC = [
  "[00:03.00;x=0.10;size=1.40] 첫 줄",
  "[00:06.00~00:09.50;t=0,0.5] 둘째 줄",
  "[00:14.00;lock=1.00] 셋째 줄",
].join("\n");

describe("lyrics edits keep the work on unchanged lines", () => {
  beforeEach(() => {
    useProjectStore.getState().setSync({ introGateSec: 0 });
    useProjectStore.getState().setLyricsText(LRC);
  });

  it("adding a line in the lyrics box leaves the other lines' times and styles", () => {
    const s = useProjectStore.getState();
    const text = toEditableLyrics(s.lines).replace("둘째 줄", "둘째 줄\n새 줄");
    s.commitLyricsInput(text);
    const lines = useProjectStore.getState().lines;
    expect(lines.map((l) => l.cleanText)).toEqual(["첫 줄", "둘째 줄", "새 줄", "셋째 줄"]);
    expect(lines[0].startTime).toBe(3);
    expect(lines[0].offsetX).toBeCloseTo(0.1);
    expect(lines[0].lineStyle.size).toBeCloseTo(1.4);
    expect(lines[1].startTime).toBe(6);
    expect(lines[1].endTime).toBe(9.5);
    expect(lines[1].timing).toEqual([0, 0.5]);
    expect(lines[3].startTime).toBe(14);
    expect(lines[3].lineStyle.lock).toBe(1);
  });

  it("adding a line from the timeline leaves the others", () => {
    const index = useProjectStore.getState().insertLine(11);
    const lines = useProjectStore.getState().lines;
    expect(index).toBe(2);
    expect(lines[2].startTime).toBe(11);
    expect(lines[0].lineStyle.size).toBeCloseTo(1.4);
    expect(lines[1].endTime).toBe(9.5);
    expect(lines[3].startTime).toBe(14);
  });

  it("applying synced times keeps each line's position, style and word timing", () => {
    useProjectStore.getState().applyLineTimes([2, 5, 12]);
    const lines = useProjectStore.getState().lines;
    expect(lines.map((l) => l.startTime)).toEqual([2, 5, 12]);
    expect(lines[0].offsetX).toBeCloseTo(0.1);
    expect(lines[0].lineStyle.size).toBeCloseTo(1.4);
    expect(lines[1].timing).toEqual([0, 0.5]);
    expect(lines[2].lineStyle.lock).toBe(1);
  });

  it("applying an alignment sets new character timing and keeps it where none was found", () => {
    useProjectStore.getState().applyAlignment([2.5, 6.2, 13], [undefined, [0, 0.3, 0.6], undefined]);
    const lines = useProjectStore.getState().lines;
    expect(lines.map((l) => l.startTime)).toEqual([2.5, 6.2, 13]);
    expect(lines[1].timing).toEqual([0, 0.3, 0.6]);
    expect(lines[1].words.some((w) => w.chars)).toBe(true);
    expect(lines[0].lineStyle.size).toBeCloseTo(1.4);
    expect(lines[2].lineStyle.lock).toBe(1);
  });
});
