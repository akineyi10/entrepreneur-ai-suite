import { useCallback, useSyncExternalStore } from "react";

type Listener = () => void;

const caches = new Map<string, unknown>();
const listeners = new Map<string, Set<Listener>>();

function read<T>(key: string, fallback: T): T {
  if (caches.has(key)) return caches.get(key) as T;
  let value = fallback;
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  caches.set(key, value);
  return value;
}

function write<T>(key: string, value: T) {
  caches.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
  listeners.get(key)?.forEach((l) => l());
}

/**
 * Demo-only persistence: everything lives in the visitor's own browser.
 * Autosaves on every update — no account, no network.
 */
export function useLocalStore<T>(key: string, fallback: T) {
  const subscribe = useCallback(
    (listener: Listener) => {
      const set = listeners.get(key) ?? new Set<Listener>();
      listeners.set(key, set);
      set.add(listener);
      return () => set.delete(listener);
    },
    [key],
  );

  const value = useSyncExternalStore(
    subscribe,
    () => read(key, fallback),
    () => fallback,
  );

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = read(key, fallback);
      write(key, typeof next === "function" ? (next as (p: T) => T)(prev) : next);
    },
    [key, fallback],
  );

  return [value, setValue] as const;
}
