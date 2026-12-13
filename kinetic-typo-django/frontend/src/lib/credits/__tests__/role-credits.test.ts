import { describe, expect, it } from "vitest";
import { creditWindow, namedRows, sanitizeRoleCredits, templateCredits } from "../role-credits";

describe("role credits", () => {
  it("fills a template with empty names and only counts named rows", () => {
    const rc = templateCredits("cover");
    expect(rc.items.map((r) => r.role)).toEqual(["원곡", "노래", "믹싱", "일러스트", "영상"]);
    expect(namedRows(rc)).toEqual([]);
    rc.items[1].name = "i2nu";
    expect(namedRows(rc)).toEqual([{ role: "노래", name: "i2nu" }]);
  });
  it("shows at the start half a second in", () => {
    expect(creditWindow({ at: "start", sec: 6 }, 100, 120)).toEqual({ from: 0.4, to: 6.4 });
  });
  it("shows at the end after the last lyric, or early enough to fit before the song ends", () => {
    expect(creditWindow({ at: "end", sec: 8 }, 100, 130)).toEqual({ from: 100.6, to: 108.6 });
    expect(creditWindow({ at: "end", sec: 8 }, 118, 120)).toEqual({ from: 112, to: 120 });
    expect(creditWindow({ at: "end", sec: 8 }, 0, 60)).toEqual({ from: 52, to: 60 });
  });
  it("reads back from storage safely", () => {
    expect(sanitizeRoleCredits(null)).toBeUndefined();
    expect(
      sanitizeRoleCredits({ items: [{ role: "노래", name: 3 }], layout: "zzz", at: "x", sec: 99 }),
    ).toEqual({
      items: [{ role: "노래", name: "" }],
      layout: "list",
      at: "end",
      sec: 30,
    });
  });
});
