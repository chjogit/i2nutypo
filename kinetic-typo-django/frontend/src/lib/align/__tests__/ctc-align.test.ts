import { describe, expect, it } from "vitest";
import { charStartTimes, forcedAlign, FRAME_SEC, logSoftmaxRows, tokenizeForVocab } from "../ctc-align";

const BLANK = 0;
/** Frames whose most likely symbol is `plan[t]` (0 = blank), as log-probs over `size` symbols. */
function frames(plan: number[], size: number, sure = 0.9): Float32Array {
  const logits = new Float32Array(plan.length * size);
  plan.forEach((v, t) => {
    for (let k = 0; k < size; k++)
      logits[t * size + k] = k === v ? Math.log(sure) : Math.log((1 - sure) / (size - 1));
  });
  return logSoftmaxRows(logits, plan.length, size);
}

const vocab = new Map([
  ["a", 1],
  ["b", 2],
  ["c", 3],
]);

describe("CTC forced alignment", () => {
  it("finds the frames each character was sung over", () => {
    const plan = [0, 0, 1, 1, 1, 0, 2, 2, 0, 0, 3, 3, 3, 0];
    const tokens = tokenizeForVocab("abc", vocab);
    const r = forcedAlign(frames(plan, 4), plan.length, 4, tokens, BLANK);
    expect(r).not.toBeNull();
    expect(r!.spans.map((s) => [s.startFrame, s.endFrame])).toEqual([
      [2, 5],
      [6, 8],
      [10, 13],
    ]);
    expect(r!.score).toBeGreaterThan(0.8);
  });

  it("keeps a doubled character as two, split by the blank between them", () => {
    const plan = [1, 1, 0, 1, 1, 0, 2];
    const r = forcedAlign(frames(plan, 4), plan.length, 4, tokenizeForVocab("aab", vocab), BLANK);
    expect(r!.spans.map((s) => s.startFrame)).toEqual([0, 3, 6]);
  });

  it("still places every character when the audio does not match", () => {
    const plan = [3, 3, 3, 3, 3, 3];
    const r = forcedAlign(frames(plan, 4), plan.length, 4, tokenizeForVocab("ab", vocab), BLANK);
    expect(r!.spans).toHaveLength(2);
    expect(r!.score).toBeLessThan(0.2);
  });

  it("gives up when there are fewer frames than characters", () => {
    expect(forcedAlign(frames([1], 4), 1, 4, tokenizeForVocab("ab", vocab), BLANK)).toBeNull();
  });

  it("skips characters the model does not know and gives them their neighbour's time", () => {
    const tokens = tokenizeForVocab("a, b", vocab);
    expect(tokens.map((t) => t.charIndex)).toEqual([0, 3]);
    const plan = [1, 1, 0, 0, 2, 2];
    const r = forcedAlign(frames(plan, 4), plan.length, 4, tokens, BLANK)!;
    const at = charStartTimes(4, r.spans, 10);
    expect(at).toEqual([10, 10 + 4 * FRAME_SEC, 10 + 4 * FRAME_SEC, 10 + 4 * FRAME_SEC]);
  });

  it("spells Hangul as jamo when the vocabulary has no syllables", () => {
    const jamo = new Map(Array.from("간".normalize("NFD")).map((c, i) => [c, i + 1]));
    const tokens = tokenizeForVocab("간", jamo);
    expect(tokens).toHaveLength(3);
    expect(new Set(tokens.map((t) => t.charIndex))).toEqual(new Set([0]));
    const plan = [0, 1, 2, 3, 0];
    const r = forcedAlign(frames(plan, 5), plan.length, 5, tokens, BLANK)!;
    expect(r.spans).toEqual([expect.objectContaining({ charIndex: 0, startFrame: 1, endFrame: 4 })]);
  });

  it("uses whole syllables when the vocabulary has them", () => {
    const syl = new Map([
      ["사", 1],
      ["랑", 2],
    ]);
    expect(tokenizeForVocab("사랑 해", syl).map((t) => t.id)).toEqual([1, 2]);
  });
});
