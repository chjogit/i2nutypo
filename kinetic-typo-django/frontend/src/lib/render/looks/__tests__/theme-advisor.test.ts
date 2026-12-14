import { describe, expect, it } from "vitest";
import { parseLyrics } from "@/lib/lyrics/parse";
import { SAMPLE_LYRICS } from "@/lib/lyrics/samples";
import { BEGINNER_THEMES } from "@/lib/mode/mode";
import { recommendThemes } from "../theme-advisor";

const opts = { duration: 40, introGateSec: 6 };

describe("theme-advisor (recommendThemes)", () => {
  it("recommends scrapbook_diary for diary and photo lyrics", () => {
    const lines = parseLyrics("오늘의 일기를 써\n사진 속 우리의 여행 기록", opts);
    const recs = recommendThemes({ lines, bpm: 104, language: "ko-KR" });
    expect(recs[0].lookPreset).toBe("scrapbook_diary");
  });

  it("recommends mono_grid for plain monochrome lyrics", () => {
    const lines = parseLyrics("흑백의 모던한 방\n미니멀한 여백 속 조용히", opts);
    const recs = recommendThemes({ lines, bpm: 108, language: "ko-KR" });
    expect(recs[0].lookPreset).toBe("mono_grid");
  });

  it("recommends digital_crt for high-BPM glitch/cyber lyrics", () => {
    const lines = parseLyrics("*에러* 난 시스템 속 *깨진* 화면\n어둠 속 사슬이 조여와 *파괴*해", opts);
    const recs = recommendThemes({ lines, bpm: 145, language: "ko-KR" });
    expect(recs[0].lookPreset).toBe("digital_crt");
  });

  it("picks only among the given themes for the beginner page", () => {
    const lines = parseLyrics("하얀 눈이 내리는 차가운 겨울밤\n얼어붙은 거리 위에서", opts);
    const recs = recommendThemes({ lines, bpm: 84, language: "ko-KR" }, 3, BEGINNER_THEMES);
    expect(recs).toHaveLength(3);
    for (const r of recs) expect(BEGINNER_THEMES).toContain(r.lookPreset);
  });

  it("ranks the sample lyrics among the beginner themes", () => {
    const lines = parseLyrics(SAMPLE_LYRICS["ja-JP"], opts);
    const [top] = recommendThemes({ lines, bpm: 98, language: "ja-JP" }, 1, BEGINNER_THEMES);
    expect(BEGINNER_THEMES).toContain(top.lookPreset);
    expect(top.tags.length).toBeGreaterThan(0);
  });
});
