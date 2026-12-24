import type { Capture } from "@/lib/film-room";

// Captures live in this browser's IndexedDB, so a refresh or a phone call doesn't
// wipe a breakdown. Nothing is uploaded.

const DB = "film-room";
const STORE = "captures";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = work(tx.objectStore(STORE));
      // Resolve on commit, not on the request: a full disk fails at commit.
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export function loadCaptures(): Promise<Capture[]> {
  return run("readonly", (store) => store.getAll() as IDBRequest<Capture[]>);
}

export async function storeCapture(capture: Capture): Promise<void> {
  await run("readwrite", (store) => store.put(capture));
}

export async function removeCapture(id: string): Promise<void> {
  await run("readwrite", (store) => store.delete(id));
}
