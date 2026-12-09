import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useProjectStore } from "../project-store";
import { SETTLE_MS, clearHistory, redo, startHistory, undo, useHistoryStore } from "../history";

const lyrics = () => useProjectStore.getState().lyricsText;

describe("undo and redo", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    startHistory();
    const s = useProjectStore.getState();
    s.setTransitions([]);
    s.commitLyricsInput("[00:01.00] 하나\n[00:04.00] 둘\n[00:07.00] 셋");
    clearHistory();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("takes back a lyrics edit with its times and does it again", () => {
    const before = lyrics();
    const linesBefore = useProjectStore.getState().lines.map((l) => [l.startTime, l.rawText]);
    // Lyrics typed again with one more line: the new line gets a time, the old lines keep theirs
    useProjectStore.getState().commitLyricsInput("하나\n둘\n셋\n넷");
    vi.advanceTimersByTime(SETTLE_MS + 10);
    expect(lyrics()).not.toBe(before);
    expect(useHistoryStore.getState().canUndo).toBe(true);

    expect(undo()).toBe(true);
    expect(lyrics()).toBe(before);
    expect(useProjectStore.getState().lines.map((l) => [l.startTime, l.rawText])).toEqual(linesBefore);
    expect(useHistoryStore.getState().canRedo).toBe(true);

    expect(redo()).toBe(true);
    expect(useProjectStore.getState().lines).toHaveLength(4);
  });

  it("takes back a line added from the timeline", () => {
    const before = lyrics();
    const [, second, third] = useProjectStore.getState().lines;
    const at = Math.round(((second.startTime + third.startTime) / 2) * 100) / 100;
    expect(useProjectStore.getState().insertLine(at)).toBe(2);
    vi.advanceTimersByTime(SETTLE_MS + 10);
    expect(useProjectStore.getState().lines).toHaveLength(4);
    expect(undo()).toBe(true);
    expect(lyrics()).toBe(before);
    expect(redo()).toBe(true);
    expect(useProjectStore.getState().lines[2].startTime).toBe(at);
  });

  it("undoes a change that is still settling right away", () => {
    const start = useProjectStore.getState().lines[1].startTime;
    useProjectStore.getState().updateLine(1, { startTime: start + 0.5 });
    expect(useProjectStore.getState().lines[1].startTime).toBeCloseTo(start + 0.5, 2);
    expect(undo()).toBe(true);
    expect(useProjectStore.getState().lines[1].startTime).toBeCloseTo(start, 2);
  });

  it("makes one step of a quick run of changes, like a slider drag", () => {
    const s = useProjectStore.getState();
    const start = s.style.fontScale;
    for (let i = 1; i <= 10; i++) {
      s.setStyle({ fontScale: start + i * 0.05 });
      vi.advanceTimersByTime(50);
    }
    vi.advanceTimersByTime(SETTLE_MS + 10);
    undo();
    expect(useProjectStore.getState().style.fontScale).toBe(start);
    expect(useHistoryStore.getState().canUndo).toBe(false);
  });

  it("covers timeline clips and drops redo after a new change", () => {
    const s = useProjectStore.getState();
    s.addTransition("whip", 5);
    vi.advanceTimersByTime(SETTLE_MS + 10);
    s.addTransition("flash", 12);
    vi.advanceTimersByTime(SETTLE_MS + 10);
    expect(useProjectStore.getState().style.transitions).toHaveLength(2);
    undo();
    expect(useProjectStore.getState().style.transitions).toHaveLength(1);
    s.setStyle({ fontScale: 1.3 });
    vi.advanceTimersByTime(SETTLE_MS + 10);
    expect(redo()).toBe(false);
    undo();
    undo();
    expect(useProjectStore.getState().style.transitions).toHaveLength(0);
  });

  it("takes back a text layer's words with its clips", () => {
    const s = useProjectStore.getState();
    const made = {
      kind: "text" as const,
      text: "제목",
      font: "sans" as const,
      weight: 700 as const,
      color: "#ffffff",
      outline: 0,
      outlineColor: "#000000",
    };
    s.addProp({ id: "made-test", fileName: "글자", objectUrl: "", width: 300, height: 340, made }, 1);
    vi.advanceTimersByTime(SETTLE_MS + 10);
    useProjectStore.getState().updateMadeLayer("made-test", { ...made, text: "바뀐 제목" }, 600, 340);
    vi.advanceTimersByTime(SETTLE_MS + 10);
    const after = useProjectStore.getState().props.find((p) => p.id === "made-test");
    expect(after?.made?.kind === "text" && after.made.text).toBe("바뀐 제목");
    expect(after?.width).toBe(600);
    expect(undo()).toBe(true);
    const back = useProjectStore.getState().props.find((p) => p.id === "made-test");
    expect(back?.made?.kind === "text" && back.made.text).toBe("제목");
    expect(back?.width).toBe(300);
    useProjectStore.getState().removeProp("made-test");
  });

  it("is not a step when nothing changed in the end", () => {
    const s = useProjectStore.getState();
    const start = s.style.fontScale;
    s.setStyle({ fontScale: start + 0.2 });
    s.setStyle({ fontScale: start });
    vi.advanceTimersByTime(SETTLE_MS + 10);
    expect(useHistoryStore.getState().canUndo).toBe(false);
    expect(undo()).toBe(false);
  });
});
