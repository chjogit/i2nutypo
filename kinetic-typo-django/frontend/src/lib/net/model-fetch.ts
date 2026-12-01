// Hugging Face refuses cross-origin requests whose Referer is a *.workers.dev
// page: the response comes back without Access-Control-Allow-Origin, so the
// browser reports "Failed to fetch" and no model can be downloaded. The same
// request without a Referer is served normally. Model downloads therefore go
// out with referrerPolicy "no-referrer"; every other request is left alone.
// Only model files travel this way; the user's audio never leaves the device.

const MODEL_HOSTS = [/^huggingface\.co$/, /(^|\.)hf\.co$/];

/** True when the URL points at a model host that must be fetched without a Referer. */
export function isModelHost(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" && MODEL_HOSTS.some((re) => re.test(hostname));
  } catch {
    return false;
  }
}

function requestUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

/** Wraps a fetch so that requests to model hosts carry no Referer. */
export function withNoReferrerForModels(base: typeof fetch): typeof fetch {
  return (input, init) =>
    isModelHost(requestUrl(input))
      ? base(input, { ...init, referrerPolicy: "no-referrer" })
      : base(input, init);
}

const INSTALLED = Symbol.for("kinetic-typo.model-fetch");

/** Patches globalThis.fetch once, for the libraries (transformers.js, neural-separate) that call it directly. */
export function installModelFetch(): void {
  const g = globalThis as typeof globalThis & { [INSTALLED]?: true };
  if (g[INSTALLED] || typeof g.fetch !== "function") return;
  g.fetch = withNoReferrerForModels(g.fetch.bind(g));
  g[INSTALLED] = true;
}

installModelFetch();
