import { describe, expect, it } from "vitest";
import { listedElements } from "../presets";
import {
  DEFAULT_ALBUM_LP,
  LP_SLIDE_SEC,
  lpOutAt,
  sanitizeAlbumLp,
  sanitizeCreditPlacement,
  splitAlbumCredit,
} from "../album-lp";

const on = { on: true, lead: 2, speed: 1 };

describe("album LP slide", () => {
  it("stays out when switched off", () => {
    expect(lpOutAt(0, 60, DEFAULT_ALBUM_LP)).toBe(1);
    expect(lpOutAt(59.9, 60, DEFAULT_ALBUM_LP)).toBe(1);
  });

  it("comes out lead seconds after the start and is back in lead seconds before the end", () => {
    expect(lpOutAt(0, 60, on)).toBe(0);
    expect(lpOutAt(2, 60, on)).toBe(0);
    expect(lpOutAt(2 + LP_SLIDE_SEC / 2, 60, on)).toBeCloseTo(0.5, 5);
    expect(lpOutAt(2 + LP_SLIDE_SEC, 60, on)).toBe(1);
    expect(lpOutAt(30, 60, on)).toBe(1);
    expect(lpOutAt(58 - LP_SLIDE_SEC, 60, on)).toBe(1);
    expect(lpOutAt(58, 60, on)).toBe(0);
    expect(lpOutAt(59.5, 60, on)).toBe(0);
  });

  it("slides faster or slower with the speed", () => {
    const t = 2 + LP_SLIDE_SEC / 2;
    expect(lpOutAt(t, 60, { ...on, speed: 1.5 })).toBeGreaterThan(lpOutAt(t, 60, on));
    expect(lpOutAt(t, 60, { ...on, speed: 0.5 })).toBeLessThan(lpOutAt(t, 60, on));
    expect(lpOutAt(2 + LP_SLIDE_SEC * 2, 60, { ...on, speed: 0.5 })).toBe(1);
  });

  it("never goes back without a song length", () => {
    expect(lpOutAt(1000, Infinity, on)).toBe(1);
  });

  it("cleans saved values", () => {
    expect(sanitizeAlbumLp(undefined)).toEqual(DEFAULT_ALBUM_LP);
    expect(sanitizeAlbumLp({ on: true, lead: 99, speed: 9 })).toEqual({ on: true, lead: 10, speed: 1.5 });
    expect(sanitizeAlbumLp({ on: "yes", lead: -1, speed: 0.1 })).toEqual({ on: false, lead: 0, speed: 0.5 });
    expect(sanitizeCreditPlacement("subtitle")).toBe("subtitle");
    expect(sanitizeCreditPlacement("x")).toBe("fixed");
  });
});

describe("title and credit split", () => {
  it("gives old saves' credit the title's switch and place", () => {
    const old = { "album_jacket.title": { on: false, amount: 0.7, x: 0.1, y: -0.2 } };
    expect(splitAlbumCredit(old)["album_jacket.credit"]).toEqual(old["album_jacket.title"]);
  });

  it("keeps a credit that was already saved", () => {
    const saved = {
      "album_jacket.title": { on: false, amount: 1 },
      "album_jacket.credit": { on: true, amount: 0.5 },
    };
    expect(splitAlbumCredit(saved)).toBe(saved);
  });

  it("lists the credit right after the title", () => {
    const ids = listedElements("album_jacket").map((d) => d.id);
    expect(ids[ids.indexOf("title") + 1]).toBe("credit");
  });
});
