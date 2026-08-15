"use client";

import { uid } from "@/lib/utils";

/**
 * Cross-navigation file passing: the hero hands picked files to a tool page
 * without a React context. Files live in a module-scope blob store (survives
 * SPA navigation) while lightweight metadata is persisted to sessionStorage,
 * so a hard refresh just drops the pending files instead of crashing.
 */

const BLOB_STORE = new Map<string, Blob>();

function storageKey(route: string) {
  return `wavepdf:pending:${route}`;
}

interface StoredItem {
  id: string;
  name: string;
  size: number;
  type: string;
}

export function storeFiles(route: string, files: File[]) {
  const items: StoredItem[] = files.map((f) => {
    const id = uid("f");
    BLOB_STORE.set(id, f);
    return { id, name: f.name, size: f.size, type: f.type };
  });
  try {
    sessionStorage.setItem(storageKey(route), JSON.stringify(items));
  } catch {
    // storage may be unavailable (private mode) — files just won't transfer
  }
}

export function consumeFiles(route: string): File[] {
  let items: StoredItem[] = [];
  try {
    const raw = sessionStorage.getItem(storageKey(route));
    if (!raw) return [];
    items = JSON.parse(raw) as StoredItem[];
    sessionStorage.removeItem(storageKey(route));
  } catch {
    return [];
  }

  return items
    .map((it) => {
      const blob = BLOB_STORE.get(it.id);
      BLOB_STORE.delete(it.id);
      if (!blob) return null;
      return new File([blob], it.name, { type: it.type });
    })
    .filter((f): f is File => f !== null);
}
