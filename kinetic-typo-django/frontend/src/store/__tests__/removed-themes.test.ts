import { describe, expect, it } from "vitest";
import { useProjectStore } from "../project-store";

describe("saves made with a removed theme", () => {
  it("open with the album jacket theme and drop the removed ids", () => {
    const s = useProjectStore.getState();
    s.importProject({
      lyricsText: "[00:01.00] 가사",
      style: {
        ...s.style,
        lookPreset: "neon_sign",
        mixLooks: ["sakura_breeze", "mono_grid"],
        lyricLook: "dark_glitch",
        lookElements: {
          "neon_sign.tubes": { on: true, amount: 1 },
          "mono_grid.grid": { on: false, amount: 1 },
        },
      },
    } as unknown as Parameters<typeof s.importProject>[0]);
    const style = useProjectStore.getState().style;
    expect(style.lookPreset).toBe("album_jacket");
    expect(style.mixLooks).toEqual(["mono_grid"]);
    expect(style.lyricLook).toBeNull();
    expect(Object.keys(style.lookElements).some((k) => k.startsWith("neon_sign."))).toBe(false);
  });
});
