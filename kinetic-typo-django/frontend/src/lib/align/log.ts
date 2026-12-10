import type { LyricLine } from "@/types/project";
import { MIN_ALIGN_SCORE, MIN_PASS2_SCORE, type AlignPlan } from "./apply";
import type { LineAlignment } from "./two-pass";

const clock = (sec: number): string => {
  const m = Math.floor(sec / 60);
  const s = (sec - m * 60).toFixed(1).padStart(4, "0");
  return `${m}:${s}`;
};

const OUTCOME: Record<AlignPlan["outcomes"][number], string> = {
  applied: "적용",
  agreed: "적용(음성 인식과 1초 안에서 일치)",
  low: `확신 낮음(1차 ${Math.round(MIN_ALIGN_SCORE * 100)}%, 2차 ${Math.round(MIN_PASS2_SCORE * 100)}% 미만)`,
  order: "앞뒤 줄과 순서가 꼬임",
  none: "글자를 못 찾음",
  overlap: "겹치는 줄(&)",
};

/** One row per line: old and new start, which pass placed it and how sure, and what happened, for reporting. */
export function formatAlignLog(
  lines: readonly Pick<LyricLine, "startTime" | "cleanText">[],
  results: readonly (LineAlignment | null)[],
  plan: Pick<AlignPlan, "startTimes" | "outcomes">,
  /** Lines speech recognition confirmed, which anchored pass 2. */
  confirmed?: ReadonlySet<number> | null,
): string {
  return lines
    .map((line, i) => {
      const r = results[i];
      const how = !r
        ? "-"
        : r.pass === 1
          ? `1차 ${Math.round(r.score * 100)}%`
          : `2차(${clock(r.from)}~${clock(r.to)}, ${r.together}줄 함께) ${Math.round(r.score * 100)}%`;
      const moved =
        plan.outcomes[i] === "applied" || plan.outcomes[i] === "agreed"
          ? ` → ${clock(plan.startTimes[i])}`
          : "";
      const anchor = confirmed?.has(i) ? " | 기준점(음성 인식 확인)" : "";
      return `${clock(line.startTime)}${moved} | ${how} | ${OUTCOME[plan.outcomes[i]]}${anchor} | ${line.cleanText}`;
    })
    .join("\n");
}
