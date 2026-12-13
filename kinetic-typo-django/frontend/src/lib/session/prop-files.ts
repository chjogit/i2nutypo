import type { PropAsset } from "@/types/project";
import { MODE } from "@/lib/mode/mode";
import { useProjectStore } from "@/store/project-store";

// Illustration layers (pictures, videos, Lottie, 3D models, text and shapes)
// kept across a reload, in this browser only. Each level page keeps its own
// list; a file is stored once under its layer id. The project file and local
// storage never hold them, because object URLs die with the page.

const DB_NAME = "kinetic-typo-props";
const DB_STORE = "layers";
/** Waits this long after the last change before writing. */
const SETTLE_MS = 600;

/** A layer as stored: everything but its page-session object URL. */
export type StoredLayer = Omit<PropAsset, "objectUrl">;

interface StoredFile {
  blob: Blob;
  savedAt: number;
}

const listKey = () => `list:${MODE}`;
const fileKey = (id: string) => `file:${id}`;

/** The layer list to store, without object URLs. */
export function layerRecords(props: readonly PropAsset[]): StoredLayer[] {
  return props.map((p) => {
    const rest: Partial<PropAsset> = { ...p };
    delete rest.objectUrl;
    return rest as StoredLayer;
  });
}

/**
 * Layers to put back from a stored list and the files found: a made layer
 * needs no file; any other layer whose file is missing is left out.
 */
export function restoredLayers(list: unknown, urlFor: (id: string) => string | null): PropAsset[] {
  if (!Array.isArray(list)) return [];
  const out: PropAsset[] = [];
  for (const raw of list) {
    if (!raw || typeof raw !== "object") continue;
    const l = raw as Partial<StoredLayer>;
    if (typeof l.id !== "string" || !Array.isArray(l.clips)) continue;
    const url = l.made ? "" : urlFor(l.id);
    if (url === null) continue;
    out.push({ ...(l as StoredLayer), objectUrl: url });
  }
  return out;
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(DB_STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/** Runs requests in one transaction and closes the database after it. */
async function inStore<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => T): Promise<T | null> {
  const db = await openDb();
  if (!db) return null;
  try {
    return await new Promise<T | null>((resolve) => {
      const tx = db.transaction(DB_STORE, mode);
      const out = run(tx.objectStore(DB_STORE));
      tx.oncomplete = () => resolve(out);
      tx.onerror = () => resolve(null);
      tx.onabort = () => resolve(null);
    });
  } catch {
    return null;
  } finally {
    db.close();
  }
}

/** Ids whose file is already stored, so a layer's file is read and written once. */
const storedFiles = new Set<string>();

async function save(props: readonly PropAsset[]): Promise<void> {
  // New files first, read from their object URLs while they are alive
  const fresh: Array<[string, Blob]> = [];
  for (const p of props) {
    if (p.made || storedFiles.has(p.id)) continue;
    const blob = await fetch(p.objectUrl)
      .then((r) => r.blob())
      .catch(() => null);
    if (blob) fresh.push([p.id, blob]);
  }
  const ids = new Set(props.map((p) => p.id));
  await inStore("readwrite", (store) => {
    for (const [id, blob] of fresh)
      store.put({ blob, savedAt: Date.now() } satisfies StoredFile, fileKey(id));
    store.put(layerRecords(props), listKey());
    // Files of layers this page no longer has (other pages' layers are kept)
    for (const id of storedFiles) if (!ids.has(id)) store.delete(fileKey(id));
  });
  for (const [id] of fresh) storedFiles.add(id);
  for (const id of [...storedFiles]) if (!ids.has(id)) storedFiles.delete(id);
}

let following = false;

/** Writes the layer list (and new files) whenever the layers change, after they settle. */
function followLayers(): void {
  if (following) return;
  following = true;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let writing = Promise.resolve();
  useProjectStore.subscribe((s, prev) => {
    if (s.props === prev.props) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      const props = useProjectStore.getState().props;
      writing = writing.then(() => save(props)).catch(() => undefined);
    }, SETTLE_MS);
  });
}

/** Puts back this page's stored layers (when it has none yet), then keeps them stored. */
export async function restoreLayers(): Promise<void> {
  try {
    const got = await inStore("readonly", (store) => {
      const list = store.get(listKey());
      const files = new Map<string, IDBRequest<StoredFile | undefined>>();
      list.onsuccess = () => {
        if (!Array.isArray(list.result)) return;
        for (const l of list.result as StoredLayer[]) {
          if (l && typeof l.id === "string" && !l.made) files.set(l.id, store.get(fileKey(l.id)));
        }
      };
      return { list, files };
    });
    if (!got || useProjectStore.getState().props.length > 0) return;
    const layers = restoredLayers(got.list.result, (id) => {
      const blob = got.files.get(id)?.result?.blob;
      if (!(blob instanceof Blob)) return null;
      storedFiles.add(id);
      return URL.createObjectURL(blob);
    });
    if (layers.length) useProjectStore.setState({ props: layers });
  } finally {
    followLayers();
  }
}
