import { describe, expect, it } from "vitest";
import {
  MIX_LEAD_SEC,
  decodeWindow,
  EMPTY_STEP_SEC,
  formatWindowLog,
  loopStart,
  resumePoint,
  type AudioWindow,
  splitSegmentWords,
  type PassLog,
} from "../windows";

const w: AudioWindow = { start: 10, end: 40, keepFrom: 10, keepTo: 39.5 };
const said = (start: number, end: number) => ({ text: "말", start, end });

describe("resumePoint", () => {
  it("decodes the rest of a window when Whisper stopped after the first phrase", () => {
    // Text only up to 15 s of a window kept to 39.5 s
    const next = resumePoint([said(10.5, 12), said(12, 15)], 10, w);
    expect(next).toBeCloseTo(14.7);
  });

  it("stops when the text reaches the end of the kept part", () => {
    expect(resumePoint([said(10.5, 20), said(20, 37)], 10, w)).toBeNull();
  });

  it("steps past a stretch that gave no text at all", () => {
    expect(resumePoint([], 10, w)).toBe(10 + EMPTY_STEP_SEC);
    // Too little left after the step
    expect(resumePoint([], 30, w)).toBeNull();
  });

  it("always moves forward", () => {
    const next = resumePoint([said(10, 10.2)], 10, w);
    expect(next).not.toBeNull();
    expect(next!).toBeGreaterThanOrEqual(11);
  });

  it("uses the window's end for the last window", () => {
    const last: AudioWindow = { start: 150, end: 177, keepFrom: 150, keepTo: Infinity };
    expect(resumePoint([said(151, 160)], 150, last)).toBeCloseTo(159.7);
    expect(resumePoint([said(151, 174)], 150, last)).toBeNull();
  });
});

describe("decodeWindow", () => {
  it("hears the lines after an early stop, once each", async () => {
    // Sung words every 2 s from 11 to 37; the recognizer stops after 2 words per pass
    const words = Array.from({ length: 14 }, (_, k) => ({
      ...said(11 + 2 * k, 12.5 + 2 * k),
      text: `말${k}`,
    }));
    const calls: number[] = [];
    const heard = await decodeWindow(w, async (from) => {
      calls.push(from);
      return words.filter((c) => c.start >= from - 0.3).slice(0, 4);
    });
    expect(calls.length).toBe(4);
    // 4 passes of 4 words, without the seam word twice
    expect(new Set(heard.map((c) => c.start)).size).toBe(heard.length);
    expect(heard.length).toBeGreaterThan(4);
    expect(Math.max(...heard.map((c) => c.end))).toBeGreaterThan(30);
  });

  it("drops the lyric bias after a pass that wrote nothing", async () => {
    const plain: boolean[] = [];
    const heard = await decodeWindow(w, async (from, _to, { plain: p }) => {
      plain.push(p);
      return p ? [said(from + 1, 38)] : [];
    });
    expect(plain).toEqual([false, true]);
    expect(heard).toHaveLength(1);
  });

  it("decodes once when the first pass covers the window", async () => {
    let n = 0;
    await decodeWindow(w, async () => {
      n++;
      return [said(11, 20), said(20, 38)];
    });
    expect(n).toBe(1);
  });
});

const word = (text: string, start: number) => ({ text, start, end: start + 0.4 });
const words = (texts: string[], at: number) => texts.map((t, k) => word(t, at + 0.5 * k));

describe("loopStart", () => {
  it("finds a lyric phrase written over and over", () => {
    const phrase = ["너와", "나,"];
    const chunks = [
      ...words(["아득한,", "꿈에", "닿을"], 10),
      ...words([...phrase, ...phrase, ...phrase, ...phrase], 12),
    ];
    // The loop starts at the second copy of the phrase
    expect(loopStart(chunks)).toBe(5);
  });

  it("leaves a phrase sung twice alone", () => {
    expect(loopStart(words(["너와", "나,", "너와", "나", "괜히"], 10))).toBe(-1);
    expect(loopStart(words(["노래가,", "노래가"], 10))).toBe(-1);
  });

  it("catches one word repeated", () => {
    expect(loopStart(words(["oh", "oh", "oh", "oh", "oh"], 10))).toBe(1);
  });
});

describe("decodeWindow with a loop", () => {
  it("cuts the loop and decodes the rest without the lyric bias", async () => {
    const plain: boolean[] = [];
    const heard = await decodeWindow(w, async (from, _to, { plain: p }) => {
      plain.push(p);
      if (!p) return [...words(["살랑이는", "바람이"], 11), ...words(Array(12).fill("와"), 12)];
      return words(["파랗게", "물든", "저", "하늘"], Math.max(from, 16)).concat(said(20, 38));
    });
    expect(plain).toEqual([false, true]);
    expect(heard.map((c) => c.text)).toEqual([
      "살랑이는",
      "바람이",
      "와",
      "파랗게",
      "물든",
      "저",
      "하늘",
      "말",
    ]);
  });
});

describe("formatWindowLog", () => {
  it("shows each pass and what the window kept", async () => {
    const passes: PassLog[] = [];
    await decodeWindow(
      w,
      async (from, _to, { plain: p }) =>
        p ? [] : [...words(["살랑이는", "바람이"], 11), ...words(Array(6).fill("와"), 12)],
      passes,
    );
    const line = formatWindowLog(w, passes, 3, 2);
    expect(line).toContain("0:10.0~0:40.0");
    expect(line).toContain("1차 0:10.0부터: 8단어");
    expect(line).toContain("반복 잘라냄");
    expect(line).toContain("(가중치 없음): 글자 없음");
    expect(line).toContain("남김 2/3");
  });
});

describe("decodeWindow after a loop from the first word", () => {
  it("decodes the whole window again without the bias", async () => {
    // Seen on a real song: one word written 220 times, timed at the clip's end
    const win: AudioWindow = { start: 9, end: 33.6, keepFrom: 0, keepTo: 33.1 };
    const calls: [number, boolean][] = [];
    const heard = await decodeWindow(win, async (from, to, { plain: p }) => {
      calls.push([from, p]);
      if (!p) return Array.from({ length: 220 }, () => ({ text: "살랑이는", start: from + 30, end: to }));
      return [...words(["살랑이는", "바람이", "맘을", "두드려", "와"], 11), said(14, 32)];
    });
    expect(calls).toEqual([
      [9, false],
      [9, true],
    ]);
    expect(heard.map((c) => c.text)).toEqual(["살랑이는", "바람이", "맘을", "두드려", "와", "말"]);
  });

  it("drops words timed past the audio they came from", async () => {
    const heard = await decodeWindow(w, async (from) =>
      from === w.start ? [said(11, 38), said(45, 46)] : [],
    );
    expect(heard).toHaveLength(1);
  });
});

describe("segment fallback", () => {
  it("decodes the window with segment timing when every word was timed outside it", async () => {
    const win: AudioWindow = { start: 9, end: 33.6, keepFrom: 0, keepTo: 33.1 };
    const calls: string[] = [];
    const passes: PassLog[] = [];
    const heard = await decodeWindow(
      win,
      async (from, to, { plain: p, segments: seg }) => {
        calls.push(`${from}${p ? "p" : ""}${seg ? "s" : ""}`);
        if (seg) return splitSegmentWords([{ text: " 살랑이는 바람이 맘을 두드려 와", start: 11, end: 15 }]);
        return [{ text: "살랑이는", start: from + 30, end: to }];
      },
      passes,
    );
    expect(calls.at(-1)).toBe("9ps");
    expect(heard.map((c) => c.text.trim())).toEqual(["살랑이는", "바람이", "맘을", "두드려", "와"]);
    const line = formatWindowLog(win, passes, heard.length, heard.length);
    expect(line).toContain("(구간 시간)");
    expect(line).toContain("[버림: 살랑이는@0:39.0]");
  });

  it("spreads a segment's words over it by length", () => {
    const words = splitSegmentWords([{ text: " 가 나다", start: 10, end: 13 }]);
    expect(words.map((c) => [c.text, c.start, c.end])).toEqual([
      [" 가", 10, 11],
      [" 나다", 11, 13],
    ]);
  });
});

describe("mix fallback", () => {
  it("listens to the original mix where the separated vocals give no words at the window's start", async () => {
    const win: AudioWindow = { start: 0, end: 30, keepFrom: 0, keepTo: 29.5 };
    const passes: PassLog[] = [];
    const heard = await decodeWindow(
      win,
      async (from, to, { mix }) => {
        if (mix)
          return [
            { text: " 마음이", start: from + 1, end: from + 2 },
            { text: " 돌아가", start: from + 3, end: from + 4 },
          ];
        // The vocals are only heard from 20 s on
        return from < 20
          ? [
              { text: " 하늘", start: 20, end: 21 },
              { text: " 위로", start: 21, end: 22 },
            ]
          : [];
      },
      passes,
      true,
    );
    expect(heard.map((c) => c.text.trim()).slice(0, 2)).toEqual(["마음이", "돌아가"]);
    expect(heard.map((c) => c.text.trim())).toContain("하늘");
    expect(heard.every((c, i) => i === 0 || c.start >= heard[i - 1].start)).toBe(true);
    expect(formatWindowLog(win, passes, heard.length, heard.length)).toContain("(원곡)");
  });

  it("does not use the mix when the vocals are heard from the start", async () => {
    const win: AudioWindow = { start: 0, end: 30, keepFrom: 0, keepTo: 29.5 };
    let mixCalls = 0;
    await decodeWindow(
      win,
      async (from, _to, { mix }) => {
        if (mix) mixCalls++;
        return from < 1
          ? [
              { text: " 가", start: 0.5, end: 1 },
              { text: " 나", start: 27, end: 28 },
            ]
          : [];
      },
      undefined,
      true,
    );
    expect(mixCalls).toBe(0);
  });

  it("starts the mix clip before the unheard stretch and keeps only the words inside it", async () => {
    const win: AudioWindow = { start: 61.3, end: 82.4, keepFrom: 61.8, keepTo: 81.9 };
    const mixFrom: number[] = [];
    const heard = await decodeWindow(
      win,
      async (from, _to, { mix }) => {
        if (!mix) return [];
        mixFrom.push(from);
        // The mix is only heard with a lead-in: a clip starting at the sung entrance hallucinates
        if (from > 61.3 - MIX_LEAD_SEC + 0.01)
          return [{ text: " 네,", start: from + 29.5, end: from + 29.6 }];
        return [
          { text: " 앞줄", start: 55, end: 56 },
          { text: " 살랑이는", start: 62, end: 63 },
          { text: " 바람이", start: 63, end: 64 },
          { text: " 맘을", start: 74, end: 75 },
          { text: " 두드려", start: 78, end: 79 },
        ];
      },
      undefined,
      true,
    );
    expect(mixFrom[0]).toBeCloseTo(61.3 - MIX_LEAD_SEC);
    expect(heard.map((c) => c.text.trim())).toEqual(["살랑이는", "바람이", "맘을", "두드려"]);
  });
});
