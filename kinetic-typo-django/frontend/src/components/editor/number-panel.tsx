import { useEffect, useRef, type CSSProperties } from "react";
import { Pane } from "tweakpane";
import type { PropClip } from "@/types/project";
import { NUMBER_GROUPS, patchOfView, viewOfClip, type NumberKey } from "@/lib/ui/number-panel";
import { useProjectStore } from "@/store/project-store";
import { usePropUiStore } from "@/store/prop-ui-store";
import { illustrationName } from "./props-panel";

/** Tweakpane drawn in the app's navy palette and UI font. */
const THEME = {
  "--tp-base-background-color": "rgb(22 32 43 / 0.94)",
  "--tp-base-shadow-color": "rgb(0 0 0 / 0.35)",
  "--tp-base-font-family": "var(--font-sans)",
  "--tp-container-background-color": "rgb(200 217 230 / 0.08)",
  "--tp-container-background-color-hover": "rgb(200 217 230 / 0.14)",
  "--tp-container-background-color-focus": "rgb(200 217 230 / 0.18)",
  "--tp-container-background-color-active": "rgb(200 217 230 / 0.22)",
  "--tp-container-foreground-color": "#C8D9E6",
  "--tp-groove-foreground-color": "rgb(200 217 230 / 0.12)",
  "--tp-input-background-color": "rgb(200 217 230 / 0.08)",
  "--tp-input-background-color-hover": "rgb(200 217 230 / 0.14)",
  "--tp-input-background-color-focus": "rgb(200 217 230 / 0.18)",
  "--tp-input-background-color-active": "rgb(200 217 230 / 0.22)",
  "--tp-input-foreground-color": "#F5EFEB",
  "--tp-label-foreground-color": "#9fb2c2",
  "--tp-monitor-background-color": "rgb(0 0 0 / 0.2)",
  "--tp-monitor-foreground-color": "#C8D9E6",
  "--tp-button-background-color": "#87a9bf",
  "--tp-button-background-color-hover": "#9dbbcf",
  "--tp-button-background-color-focus": "#b4ccdc",
  "--tp-button-background-color-active": "#c8d9e6",
  "--tp-button-foreground-color": "#16202b",
} as CSSProperties;

/**
 * Numbers of the layer clip picked in the timeline, beside the preview:
 * drag a value sideways or type it. Changes go through the store, so a drag
 * is one undo step and moving the layer on the preview updates the numbers.
 */
export function NumberPanel() {
  const selected = usePropUiStore((s) => s.selected);
  const hostRef = useRef<HTMLDivElement>(null);
  const propId = selected?.propId;
  const clipId = selected?.clipId;

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !propId || !clipId) return;
    const find = (): PropClip | undefined =>
      useProjectStore
        .getState()
        .props.find((p) => p.id === propId && p.onTimeline)
        ?.clips.find((c) => c.id === clipId);
    const first = find();
    if (!first) return;

    const params = viewOfClip(first);
    const pane = new Pane({
      container: host,
      title: illustrationName(useProjectStore.getState().props, propId),
    });
    // Values written from the store are not edits
    let syncing = false;
    for (const group of NUMBER_GROUPS) {
      const folder = pane.addFolder({ title: group.title, expanded: group.title !== "시간" });
      for (const f of group.fields) {
        const binding = folder.addBinding(params, f.key, {
          label: f.label,
          min: f.min,
          ...(Number.isFinite(f.max) && { max: f.max }),
          step: f.step,
          format: (v: number) => `${v.toFixed(f.step < 1 ? Math.ceil(-Math.log10(f.step)) : 0)}${f.unit}`,
        });
        binding.on("change", (ev) => {
          if (syncing) return;
          const s = useProjectStore.getState();
          s.updatePropClip(propId, clipId, patchOfView(f.key as NumberKey, ev.value, s.duration));
        });
      }
    }

    const unsub = useProjectStore.subscribe((s, prev) => {
      if (s.props === prev.props) return;
      const clip = find();
      if (!clip) return;
      const next = viewOfClip(clip);
      if ((Object.keys(next) as NumberKey[]).every((k) => next[k] === params[k])) return;
      Object.assign(params, next);
      syncing = true;
      try {
        pane.refresh();
      } finally {
        syncing = false;
      }
    });
    return () => {
      unsub();
      pane.dispose();
    };
  }, [propId, clipId]);

  if (!propId || !clipId) return null;
  return (
    <div
      ref={hostRef}
      role="group"
      aria-label="선택한 레이어 숫자 패널"
      style={THEME}
      className="absolute top-2 right-2 z-20 w-60 max-w-[calc(100%-1rem)]"
    />
  );
}
