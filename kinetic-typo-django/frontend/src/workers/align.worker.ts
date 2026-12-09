/// <reference lib="webworker" />
// Must come first: model downloads from Hugging Face go out without a Referer
import "@/lib/net/model-fetch";
import { runAlign } from "@/lib/align/run-align";
import type { AlignRequest, AlignResponse } from "@/lib/align/protocol";

// Character-level forced alignment (wav2vec2 CTC), one worker per job,
// terminated afterwards to free memory. The audio never leaves the device.

const post = (msg: AlignResponse) => self.postMessage(msg);

self.onmessage = async (event: MessageEvent<AlignRequest>) => {
  if (event.data.type !== "align") return;
  try {
    await runAlign(event.data, post);
  } catch (err) {
    post({ type: "error", message: err instanceof Error ? err.message : String(err) });
  }
};
