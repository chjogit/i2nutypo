import { describe, expect, it } from "vitest";
import { clampModel, defaultModel, isModelFile, modelAnimTime, modelPose } from "../model-data";

describe("3D model layers", () => {
  it("turns at the set speed", () => {
    const m = { spin: 6, tilt: 0, float: 0 };
    expect(modelPose(m, 0).yaw).toBe(0);
    // 6 turns a minute = one turn in 10 s
    expect(modelPose(m, 10).yaw).toBeCloseTo(2 * Math.PI);
    expect(modelPose({ ...m, spin: -6 }, 5).yaw).toBeCloseTo(-Math.PI);
  });

  it("leans and floats as set", () => {
    const p = modelPose({ spin: 0, tilt: 30, float: 1 }, 1);
    expect(p.pitch).toBeCloseTo(Math.PI / 6);
    expect(p.lift).toBeCloseTo(0.06);
    expect(modelPose({ spin: 0, tilt: 0, float: 0 }, 1).lift).toBe(0);
  });

  it("keeps settings in range", () => {
    expect(clampModel({ ...defaultModel("x"), spin: 99, tilt: -99, float: 2 })).toEqual({
      poster: "x",
      spin: 30,
      tilt: -60,
      float: 1,
    });
    expect(clampModel({ ...defaultModel("x"), spin: Number.NaN }).spin).toBe(0);
  });

  it("loops the file's own animation from the clip start", () => {
    const m = defaultModel("x", 2.5);
    expect(m.anim).toBe(true);
    expect(m.spin).toBe(0);
    expect(modelAnimTime(m, 1)).toBe(1);
    expect(modelAnimTime(m, 6)).toBeCloseTo(1);
    expect(modelAnimTime({ ...m, anim: false }, 1)).toBeNull();
    expect(modelAnimTime(defaultModel("x"), 1)).toBeNull();
  });

  it("keeps the animation setting when clamped", () => {
    expect(clampModel({ ...defaultModel("x", 3), anim: false })).toMatchObject({
      animDuration: 3,
      anim: false,
    });
    expect(clampModel(defaultModel("x"))).not.toHaveProperty("animDuration");
  });

  it("knows model files by name", () => {
    expect(isModelFile("robot.GLB")).toBe(true);
    expect(isModelFile("scene.gltf")).toBe(true);
    expect(isModelFile("box.json")).toBe(false);
  });
});
