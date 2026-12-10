import { describe, expect, it } from "vitest";
import { alignLines, pickAnchors, type EmitFn, type LineAlignment } from "../two-pass";
import { FRAME_SEC } from "../ctc-align";

const vocab = new Map([
  ["_", 0],
  ...Array.from("가나다라마바사아자차").map((c, i) => [c, i + 1] as [string, number]),
]);
const V = vocab.size;

/** A song where each character is sung for 0.2 s at the given time; the model hears it clearly. */
function fakeSong(sung: [string, number][]): EmitFn {
  return async (startSec, endSec) => {
    const frames = Math.floor((endSec - startSec) / FRAME_SEC);
    const logProbs = new Float32Array(frames * V).fill(Math.log(0.01));
    for (let t = 0; t < frames; t++) {
      const sec = startSec + t * FRAME_SEC;
      const hit = sung.find(([, at]) => sec >= at && sec < at + 0.2);
      logProbs[t * V + (hit ? vocab.get(hit[0])! : 0)] = Math.log(0.9);
    }
    return { logProbs, frames, vocabSize: V, startSec, frameSec: FRAME_SEC };
  };
}

const sung: [string, number][] = [
  ["가", 5],
  ["나", 5.5],
  ["다", 6],
  ["라", 20],
  ["마", 20.5],
  ["바", 30],
  ["사", 30.5],
  ["아", 31],
];

describe("alignLines", () => {
  it("places lines whose starts are about right in the first pass", async () => {
    const lines = [
      { lineIdx: 0, text: "가나다", start: 5.3 },
      { lineIdx: 1, text: "라마", start: 19.4 },
      { lineIdx: 2, text: "바사아", start: 30.2 },
    ];
    const out = await alignLines(lines, 40, vocab, 0, fakeSong(sung));
    expect(out.map((r) => r?.pass)).toEqual([1, 1, 1]);
    expect(out[1]!.charTimes[0]).toBeCloseTo(20, 1);
    expect(out[0]!.score).toBeGreaterThan(0.8);
  });

  it("finds a line far from its start in the second pass, between sure lines", async () => {
    const lines = [
      { lineIdx: 0, text: "가나다", start: 5 },
      { lineIdx: 1, text: "라마", start: 26 },
      { lineIdx: 2, text: "바사아", start: 30 },
    ];
    const out = await alignLines(lines, 40, vocab, 0, fakeSong(sung));
    expect(out[1]!.pass).toBe(2);
    expect(out[1]!.together).toBe(1);
    expect(out[1]!.charTimes[0]).toBeCloseTo(20, 1);
    expect(out[1]!.from).toBeCloseTo(6.2, 1);
    expect(out[1]!.to).toBeCloseTo(30, 1);
  });
});

describe("pickAnchors", () => {
  const r = (score: number, at: number): LineAlignment => ({
    lineIdx: 0,
    charTimes: [at],
    endSec: at + 1,
    score,
    pass: 1,
    from: 0,
    to: 0,
    together: 1,
  });
  it("keeps sure lines in time order", () => {
    expect(pickAnchors([r(0.9, 5), r(0.2, 10), r(0.9, 4), r(0.9, 12), null])).toEqual([
      true,
      false,
      false,
      true,
      false,
    ]);
  });
});

describe("alignLines with no sure line", () => {
  it("aligns the whole song in pass 2 when every line starts far off", async () => {
    const lines = [
      { lineIdx: 0, text: "가나다", start: 60 },
      { lineIdx: 1, text: "라마", start: 70 },
      { lineIdx: 2, text: "바사아", start: 80 },
    ];
    const out = await alignLines(lines, 200, vocab, 0, fakeSong(sung));
    expect(out.map((r) => r?.pass)).toEqual([2, 2, 2]);
    expect(out[0]!.together).toBe(3);
    expect(out.map((r) => Math.round(r!.charTimes[0]))).toEqual([5, 20, 30]);
  });
});
