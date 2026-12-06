import { useEffect } from "react";
import { isTextEntry } from "@/lib/ui/text-entry";
import { redo, undo, useHistoryStore } from "@/store/history";

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
const MOD = IS_MAC ? "⌘" : "Ctrl";

/**
 * Ctrl(⌘)+Z takes back the last step, Ctrl(⌘)+Shift+Z or Ctrl+Y does it
 * again. Inside a text box the browser's own text undo runs instead.
 */
export function useUndoShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || isTextEntry(e.target)) return;
      const key = e.key.toLowerCase();
      const wantsRedo = (key === "z" && e.shiftKey) || (key === "y" && !e.shiftKey);
      const wantsUndo = key === "z" && !e.shiftKey;
      if (!wantsUndo && !wantsRedo) return;
      e.preventDefault();
      if (wantsRedo) redo();
      else undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

const BTN =
  "flex h-6 items-center gap-1 rounded px-2 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-600 disabled:hover:bg-transparent";

/** Undo and redo buttons, greyed out when there is nothing to take back or do again. */
export function UndoButtons({ className = "" }: { className?: string }) {
  const canUndo = useHistoryStore((s) => s.canUndo);
  const canRedo = useHistoryStore((s) => s.canRedo);
  return (
    <div
      className={`flex items-center rounded-md bg-zinc-900 p-0.5 text-xs ${className}`}
      role="group"
      aria-label="작업 기록"
    >
      <button
        type="button"
        onClick={() => undo()}
        disabled={!canUndo}
        title={`되돌리기 (${MOD}+Z)`}
        aria-keyshortcuts={IS_MAC ? "Meta+Z" : "Control+Z"}
        className={BTN}
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current stroke-2" aria-hidden="true">
          <path d="M9 14 4.5 9.5 9 5" />
          <path d="M4.5 9.5h9a5.5 5.5 0 0 1 0 11H11" />
        </svg>
        되돌리기
      </button>
      <button
        type="button"
        onClick={() => redo()}
        disabled={!canRedo}
        title={`다시 실행 (${MOD}+Shift+Z)`}
        aria-keyshortcuts={IS_MAC ? "Meta+Shift+Z" : "Control+Shift+Z Control+Y"}
        className={BTN}
      >
        다시 실행
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current stroke-2" aria-hidden="true">
          <path d="M15 14l4.5-4.5L15 5" />
          <path d="M19.5 9.5h-9a5.5 5.5 0 0 0 0 11H13" />
        </svg>
      </button>
    </div>
  );
}
