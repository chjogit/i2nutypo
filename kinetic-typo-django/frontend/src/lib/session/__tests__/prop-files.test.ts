import { describe, expect, it } from "vitest";
import type { PropAsset, PropClip } from "@/types/project";
import { layerRecords, restoredLayers } from "../prop-files";

const clip = { id: "c1", start: 1, end: 5 } as PropClip;
const base = (id: string, extra: Partial<PropAsset> = {}): PropAsset => ({
  id,
  fileName: `${id}.png`,
  objectUrl: `blob:${id}`,
  width: 10,
  height: 10,
  onTimeline: true,
  clips: [clip],
  ...extra,
});

describe("kept illustration layers", () => {
  it("stores layers without their page-session URLs", () => {
    const rec = layerRecords([base("a", { lottie: { duration: 2, poster: "p" } })]);
    expect(rec[0]).not.toHaveProperty("objectUrl");
    expect(rec[0].lottie).toEqual({ duration: 2, poster: "p" });
    expect(rec[0].clips).toEqual([clip]);
  });

  it("puts layers back with new URLs, in order, dropping ones whose file is gone", () => {
    const list = layerRecords([
      base("a"),
      base("b", { model: { poster: "p", spin: 6, tilt: 15, float: 0 } }),
      base("c"),
      base("t", {
        objectUrl: "",
        made: { kind: "shape", shape: "rect", color: "#000", stroke: 0, radius: 0 },
      }),
    ]);
    const out = restoredLayers(list, (id) => (id === "c" ? null : `blob:new-${id}`));
    expect(out.map((p) => p.id)).toEqual(["a", "b", "t"]);
    expect(out[0].objectUrl).toBe("blob:new-a");
    expect(out[1].model?.spin).toBe(6);
    // A made layer needs no file
    expect(out[2].objectUrl).toBe("");
  });

  it("ignores a broken stored list", () => {
    expect(restoredLayers(null, () => "x")).toEqual([]);
    expect(restoredLayers([{ id: 3 }, "x", { id: "ok", clips: [] }], () => "u").map((p) => p.id)).toEqual([
      "ok",
    ]);
  });
});
