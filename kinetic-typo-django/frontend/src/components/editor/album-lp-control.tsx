import { useId } from "react";
import type { CreditPlacement } from "@/types/project";
import { DEFAULT_ALBUM_LP, LP_LEAD_RANGE, LP_SPEED_RANGE } from "@/lib/render/looks/album-lp";
import { useProjectStore } from "@/store/project-store";
import { Tip } from "@/components/ui/tip";
import {
  FIELD_LABEL,
  FIELD_ROW_WIDE,
  SEGMENTS,
  SLIDER_CELL,
  SLIDER_VALUE,
  segmentClass,
} from "./readability-controls";

/** Album jacket: the record coming out of the cover at the start of the song and going back at the end. */
export function AlbumLpControl() {
  const lp = useProjectStore((s) => s.style.albumLp) ?? DEFAULT_ALBUM_LP;
  const setStyle = useProjectStore((s) => s.setStyle);
  const ids = useId();
  const set = (patch: Partial<typeof lp>) => setStyle({ albumLp: { ...lp, ...patch } });
  return (
    <div className="space-y-2 rounded-md border border-zinc-800/70 px-2 py-2">
      <div className="flex h-8 items-center gap-2 text-xs text-zinc-200">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={lp.on}
            onChange={(e) => set({ on: e.target.checked })}
            className="h-4 w-4 accent-tide-500"
          />
          커버에서 LP판 나오기
        </label>
        <Tip>
          곡이 시작되고 정한 초가 지나면 LP판이 정사각 커버에서 미끄러져 나오고, 곡이 끝나기 같은 초 전에 다시
          커버 속으로 들어갑니다. 켜면 레코드와 정사각 커버가 함께 보입니다.
        </Tip>
      </div>
      {lp.on && (
        <div className={FIELD_ROW_WIDE}>
          <span className={FIELD_LABEL}>
            <label htmlFor={`${ids}-lead`}>나오는 시점</label>
            <Tip>곡 시작 뒤 몇 초에 나올지, 곡 끝 몇 초 전에 다 들어가 있을지 정합니다.</Tip>
          </span>
          <div className={SLIDER_CELL}>
            <input
              id={`${ids}-lead`}
              type="range"
              min={LP_LEAD_RANGE[0]}
              max={LP_LEAD_RANGE[1]}
              step={0.1}
              value={lp.lead}
              onChange={(e) => set({ lead: Number(e.target.value) })}
              className="min-w-0 flex-1 accent-tide-500"
            />
            <span className={SLIDER_VALUE}>{lp.lead.toFixed(1)}초</span>
          </div>
          <span className={FIELD_LABEL}>
            <label htmlFor={`${ids}-speed`}>속도</label>
            <Tip>×1.0이면 약 1.6초 동안 나오고 들어갑니다. ×0.5는 두 배 느리게, ×1.5는 더 빠르게.</Tip>
          </span>
          <div className={SLIDER_CELL}>
            <input
              id={`${ids}-speed`}
              type="range"
              min={LP_SPEED_RANGE[0]}
              max={LP_SPEED_RANGE[1]}
              step={0.05}
              value={lp.speed}
              onChange={(e) => set({ speed: Number(e.target.value) })}
              onDoubleClick={() => set({ speed: 1 })}
              className="min-w-0 flex-1 accent-tide-500"
            />
            <span className={SLIDER_VALUE}>×{lp.speed.toFixed(2)}</span>
          </div>
        </div>
      )}
    </div>
  );
}

const PLACEMENTS: ReadonlyArray<readonly [CreditPlacement, string]> = [
  ["fixed", "고정 위치"],
  ["subtitle", "자막 자리"],
];

/** Whether the credit stays in the theme's own place or shows where the subtitles sit. */
export function CreditPlacementControl() {
  const placement = useProjectStore((s) => s.style.creditPlacement) ?? "fixed";
  const setStyle = useProjectStore((s) => s.setStyle);
  return (
    <div className={FIELD_ROW_WIDE}>
      <span className={FIELD_LABEL}>
        크레딧 위치
        <Tip>
          고정 위치는 테마가 정한 자리(앨범 자켓은 제목 아래)에 두고, ⌖로 옮길 수 있습니다. 자막 자리는 하단
          자막이 나오는 곳에 자막 글씨로 보여 주고, 가사 자막이 나오는 동안은 비켜 줍니다.
        </Tip>
      </span>
      <div role="radiogroup" aria-label="크레딧 위치" className={`${SEGMENTS} grid-cols-2`}>
        {PLACEMENTS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={placement === id}
            onClick={() => setStyle({ creditPlacement: id })}
            className={segmentClass(placement === id)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
