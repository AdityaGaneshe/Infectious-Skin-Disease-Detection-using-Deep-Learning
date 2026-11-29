import type { ScreeningResult, UploadedImage } from './types';

/**
 * Local scan history persistence. History is stored in localStorage for the
 * demo and is never sent to a server. Each entry is clearly marked as demo data.
 */

const HISTORY_KEY = 'skinscreen.history.v1';

export interface HistoryEntry {
  id: string;
  prediction: ScreeningResult['prediction'];
  topScore: number;
  abstained: boolean;
  model: string;
  modelVersion: string;
  createdAt: string;
  imageThumbnail: string;
  imageName: string;
  processingTimeMs: number;
  mock: boolean;
}

function readRaw(): HistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRaw(entries: HistoryEntry[]) {
  if (typeof window === 'undefined') return;
  try {
    // Keep only the most recent 20 scans to stay within localStorage limits.
    window.localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(entries.slice(0, 20))
    );
  } catch {
    // Storage full (large data URLs). Drop oldest and retry once.
    try {
      window.localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(entries.slice(0, 5))
      );
    } catch {
      /* give up silently */
    }
  }
}

export function listHistory(): HistoryEntry[] {
  return readRaw().sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getHistoryEntry(id: string): HistoryEntry | undefined {
  return readRaw().find((e) => e.id === id);
}

export function saveToHistory(result: ScreeningResult): HistoryEntry {
  const entry: HistoryEntry = {
    id: result.id,
    prediction: result.prediction,
    topScore: result.topScore ?? 0,
    abstained: result.abstained,
    model: result.model,
    modelVersion: result.modelVersion,
    createdAt: result.createdAt,
    imageThumbnail: result.imageThumbnail ?? '',
    imageName: result.imageName ?? 'Uploaded image',
    processingTimeMs: result.processingTimeMs,
    mock: result.mock ?? false,
  };
  const all = readRaw().filter((e) => e.id !== entry.id);
  all.unshift(entry);
  writeRaw(all);
  return entry;
}

export function deleteHistoryItem(id: string) {
  writeRaw(readRaw().filter((e) => e.id !== id));
}

export function clearHistory() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(HISTORY_KEY);
}

/**
 * Transient pending-result store so the loading page can hand the result to
 * /results/[id] without a real backend. Lives in sessionStorage.
 */
const PENDING_KEY = 'skinscreen.pending.v1';

export function setPendingResult(
  id: string,
  image: UploadedImage
) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      PENDING_KEY,
      JSON.stringify({ id, image })
    );
  } catch {
    /* ignore */
  }
}

export function getPendingImage(): { id: string; image: UploadedImage } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearPending() {
  if (typeof window === 'undefined') return;
  window.sessionStorage.removeItem(PENDING_KEY);
}

const RESULT_KEY = (id: string) => `skinscreen.result.${id}`;

export function cacheResult(result: ScreeningResult) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(RESULT_KEY(result.id), JSON.stringify(result));
  } catch {
    /* ignore */
  }
}

export function getCachedResult(id: string): ScreeningResult | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(RESULT_KEY(id));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
