import type { CreditLayout, CreditRole, RoleCredits } from "@/types/project";

// Credits by role (vocals, mix, illustration…). This file holds the templates,
// the window of time they show in and reading them back from storage; drawing
// is in lib/render/looks/role-credits.ts.

export const CREDIT_SEC_RANGE = [3, 30] as const;

export const CREDIT_LAYOUTS: readonly { id: CreditLayout; label: string }[] = [
  { id: "list", label: "목록" },
  { id: "roll", label: "올라감" },
  { id: "corner", label: "구석" },
];

/** Ready-made sets of roles; names are left empty for the user to fill in. */
export const CREDIT_TEMPLATES: readonly { id: string; label: string; roles: readonly string[] }[] = [
  { id: "cover", label: "커버곡", roles: ["원곡", "노래", "믹싱", "일러스트", "영상"] },
  { id: "original", label: "자작곡", roles: ["작사", "작곡", "편곡", "노래", "일러스트", "영상"] },
  { id: "translated", label: "번역 가사", roles: ["원곡", "번역", "노래", "영상"] },
  { id: "collab", label: "합작", roles: ["기획", "노래", "믹싱", "일러스트", "영상", "도움"] },
];

export function templateCredits(id: string, layout: CreditLayout = "list"): RoleCredits {
  const t = CREDIT_TEMPLATES.find((x) => x.id === id) ?? CREDIT_TEMPLATES[0];
  return {
    items: t.roles.map((role) => ({ role, name: "" })),
    layout,
    at: layout === "corner" ? "start" : "end",
    sec: layout === "roll" ? 12 : 8,
  };
}

/** Rows with a name typed (the role may be empty). */
export const namedRows = (rc: RoleCredits | undefined): CreditRole[] =>
  rc ? rc.items.filter((r) => r.name.trim()) : [];

/**
 * When the credits show, in song seconds. At the start they come on half a
 * second in; at the end after the last lyric, or early enough to show in full
 * before the song ends.
 */
export function creditWindow(
  rc: Pick<RoleCredits, "at" | "sec">,
  songEnd: number,
  songLength: number | undefined,
): { from: number; to: number } {
  const sec = Math.min(CREDIT_SEC_RANGE[1], Math.max(CREDIT_SEC_RANGE[0], rc.sec));
  if (rc.at === "start") return { from: 0.4, to: 0.4 + sec };
  const after = songEnd > 0 ? songEnd + 0.6 : 0;
  const from =
    songLength && songLength > 0 ? Math.max(0, Math.min(after || Infinity, songLength - sec)) : after;
  return { from, to: from + sec };
}

const LAYOUT_IDS = new Set<string>(CREDIT_LAYOUTS.map((l) => l.id));

/** Role credits read back from storage, or undefined when they are not. */
export function sanitizeRoleCredits(raw: unknown): RoleCredits | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.items)) return undefined;
  const items: CreditRole[] = [];
  for (const x of r.items as unknown[]) {
    if (!x || typeof x !== "object") continue;
    const row = x as Record<string, unknown>;
    items.push({
      role: typeof row.role === "string" ? row.role.slice(0, 40) : "",
      name: typeof row.name === "string" ? row.name.slice(0, 80) : "",
    });
  }
  const sec = typeof r.sec === "number" && Number.isFinite(r.sec) ? r.sec : 8;
  return {
    items: items.slice(0, 16),
    layout: LAYOUT_IDS.has(String(r.layout)) ? (r.layout as CreditLayout) : "list",
    at: r.at === "start" ? "start" : "end",
    sec: Math.min(CREDIT_SEC_RANGE[1], Math.max(CREDIT_SEC_RANGE[0], sec)),
  };
}
