import { useSyncExternalStore } from "react";

const KEY = "aibh:favorites";
let favorites: string[] = [];
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) favorites = JSON.parse(raw) as string[];
  } catch {
    favorites = [];
  }
}

function emit() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(favorites));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  load();
  return favorites;
}

const serverSnapshot: string[] = [];

export function useFavorites() {
  return useSyncExternalStore(subscribe, getSnapshot, () => serverSnapshot);
}

export function toggleFavorite(id: string) {
  load();
  favorites = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
  emit();
  return favorites.includes(id);
}