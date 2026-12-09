import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

/** Opening follows the standard curve; closing takes 70% of the time, so it never lags behind a click. */
const OPEN = { duration: 0.22, ease: [0.2, 0, 0, 1] as const };
const CLOSE = { duration: 0.15, ease: [0.3, 0, 1, 1] as const };

/**
 * A section of controls that folds away: its title row toggles it, with an
 * optional slot on the right (a lock or reset button) that stays visible.
 */
export function Fold({
  title,
  right,
  defaultOpen = true,
  children,
  className = "space-y-2 border-t border-zinc-800/70 pt-3",
}: {
  title: ReactNode;
  right?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const still = useReducedMotion() === true;
  const id = useId();
  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={id}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-xs font-semibold text-zinc-300 hover:text-zinc-100"
        >
          <span
            aria-hidden
            className={`text-[11px] text-zinc-400 transition-transform ${open ? "" : "-rotate-90"}`}
          >
            ▾
          </span>
          <span className="truncate">{title}</span>
        </button>
        {right}
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            id={id}
            initial={still ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1, transition: still ? { duration: 0 } : OPEN }}
            exit={
              still
                ? { opacity: 0, transition: { duration: 0 } }
                : { height: 0, opacity: 0, transition: CLOSE }
            }
            // Clipped only while it moves, so focus rings and popovers inside are not cut off at rest
            style={{ overflow: "hidden" }}
            onAnimationComplete={(def) => {
              const el = document.getElementById(id);
              if (el && typeof def === "object" && def !== null && "height" in def && def.height === "auto")
                el.style.overflow = "visible";
            }}
            onAnimationStart={() => {
              const el = document.getElementById(id);
              if (el) el.style.overflow = "hidden";
            }}
          >
            <div className="space-y-2">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
