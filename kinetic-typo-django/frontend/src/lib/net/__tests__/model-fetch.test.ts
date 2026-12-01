import { describe, expect, it, vi } from "vitest";
import { isModelHost, withNoReferrerForModels } from "../model-fetch";

describe("isModelHost", () => {
  it("matches Hugging Face and its CDN hosts", () => {
    expect(isModelHost("https://huggingface.co/onnx-community/whisper-small/resolve/main/config.json")).toBe(
      true,
    );
    expect(isModelHost("https://us.aws.cdn.hf.co/xet-bridge-us/abc")).toBe(true);
    expect(isModelHost("https://cas-bridge.xethub.hf.co/x")).toBe(true);
  });
  it("leaves other hosts alone", () => {
    expect(isModelHost("https://cdn.jsdelivr.net/npm/onnxruntime-web@1.30.0/dist/x.wasm")).toBe(false);
    expect(isModelHost("https://evilhuggingface.co/x")).toBe(false);
    expect(isModelHost("https://hf.co.evil.com/x")).toBe(false);
    expect(isModelHost("blob:https://i2nutypo.i2nu.workers.dev/123")).toBe(false);
    expect(isModelHost("/static/js/x.js")).toBe(false);
  });
});

describe("withNoReferrerForModels", () => {
  it("drops the Referer only for model hosts and keeps other options", async () => {
    const base = vi.fn(async () => new Response("ok")) as unknown as typeof fetch;
    const f = withNoReferrerForModels(base);
    const headers = { Range: "bytes=0-1" };
    await f("https://huggingface.co/a/resolve/main/config.json", { headers });
    await f(new URL("https://huggingface.co/b"));
    await f(new Request("https://huggingface.co/c"));
    await f("https://cdn.jsdelivr.net/x", { headers });
    const calls = (base as unknown as { mock: { calls: [unknown, RequestInit | undefined][] } }).mock.calls;
    expect(calls[0][1]).toEqual({ headers, referrerPolicy: "no-referrer" });
    expect(calls[1][1]).toEqual({ referrerPolicy: "no-referrer" });
    expect(calls[2][1]).toEqual({ referrerPolicy: "no-referrer" });
    expect(calls[3][1]).toEqual({ headers });
  });
});
