import { GeneratedHistoryItem } from '../types';

const STORAGE_KEY = 'mzm_news_generation_history_v1';
export const HISTORY_MAX_ITEMS = 10;
export const HISTORY_TTL_MS = 48 * 60 * 60 * 1000; // 48 hours in milliseconds

export const HISTORY_CHANGE_EVENT = 'mzm_generation_history_changed';

/**
 * Extracts a clean first headline or short snippet from the generated news script.
 */
export function extractHeadlineOrSnippet(script: string, fallback: string = 'Untitled News Script'): string {
  if (!script || !script.trim()) return fallback;
  const lines = script.split('\n').map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    // Skip divider or metadata markers
    if (line.startsWith('---') || line.startsWith('===') || line.startsWith('***')) continue;
    // Strip markdown formatting
    const cleaned = line.replace(/^[#*>\-_\s]+/, '').replace(/[*_`]/g, '').trim();
    if (cleaned.length >= 8) {
      return cleaned.length > 120 ? cleaned.slice(0, 117) + '...' : cleaned;
    }
  }
  return fallback;
}

/**
 * Cleans expired records older than 48 hours.
 * Returns the cleaned list and saves to localStorage if any were purged.
 */
export function cleanExpiredHistory(): GeneratedHistoryItem[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const items: GeneratedHistoryItem[] = JSON.parse(raw);
    if (!Array.isArray(items)) {
      localStorage.removeItem(STORAGE_KEY);
      return [];
    }

    const now = Date.now();
    const validItems = items.filter((item) => {
      // Validate structure and 48hr TTL
      if (!item || !item.id || !item.timestamp) return false;
      const expiresAt = item.expiresAt || item.timestamp + HISTORY_TTL_MS;
      return expiresAt > now;
    });

    // Keep up to 10 latest
    const cappedItems = validItems
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, HISTORY_MAX_ITEMS);

    if (cappedItems.length !== items.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cappedItems));
      window.dispatchEvent(new CustomEvent(HISTORY_CHANGE_EVENT, { detail: cappedItems }));
    }

    return cappedItems;
  } catch (err) {
    console.error('Failed to parse or clean generation history:', err);
    return [];
  }
}

/**
 * Gets all active history items, ensuring expired items are purged.
 */
export function getGenerationHistory(): GeneratedHistoryItem[] {
  return cleanExpiredHistory();
}

/**
 * Saves a newly generated script to history.
 * Caps at 10 items, automatically prunes anything older than 48 hours.
 */
export function saveGenerationHistoryItem(
  payload: Omit<GeneratedHistoryItem, 'id' | 'timestamp' | 'expiresAt'> & { id?: string }
): GeneratedHistoryItem {
  if (typeof window === 'undefined' || !window.localStorage) {
    const now = Date.now();
    return {
      ...payload,
      id: payload.id || `hist_${now}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: now,
      expiresAt: now + HISTORY_TTL_MS,
    };
  }

  const existing = cleanExpiredHistory();
  const now = Date.now();
  const id = payload.id || `hist_${now}_${Math.random().toString(36).slice(2, 7)}`;

  const newItem: GeneratedHistoryItem = {
    ...payload,
    id,
    timestamp: now,
    expiresAt: now + HISTORY_TTL_MS,
    headlineOrSnippet: payload.headlineOrSnippet || extractHeadlineOrSnippet(payload.script),
  };

  // If item with same ID exists, update it in place; otherwise prepend
  const filtered = existing.filter((item) => item.id !== id);
  const updated = [newItem, ...filtered].slice(0, HISTORY_MAX_ITEMS);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(HISTORY_CHANGE_EVENT, { detail: updated }));
  } catch (err) {
    console.error('Failed to save generation history to localStorage:', err);
  }

  return newItem;
}

/**
 * Updates an existing history item with async results (e.g. SEO, Titles, Bulletins).
 */
export function updateGenerationHistoryItem(
  id: string,
  updates: Partial<Omit<GeneratedHistoryItem, 'id' | 'timestamp' | 'expiresAt'>>
): void {
  if (typeof window === 'undefined' || !window.localStorage) return;

  const existing = cleanExpiredHistory();
  const index = existing.findIndex((item) => item.id === id);
  if (index === -1) return;

  const current = existing[index];
  existing[index] = {
    ...current,
    ...updates,
    headlineOrSnippet: updates.headlineOrSnippet || current.headlineOrSnippet,
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    window.dispatchEvent(new CustomEvent(HISTORY_CHANGE_EVENT, { detail: existing }));
  } catch (err) {
    console.error('Failed to update generation history item:', err);
  }
}

/**
 * Deletes a single history item by id.
 */
export function deleteGenerationHistoryItem(id: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;

  const existing = cleanExpiredHistory();
  const updated = existing.filter((item) => item.id !== id);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(HISTORY_CHANGE_EVENT, { detail: updated }));
  } catch (err) {
    console.error('Failed to delete generation history item:', err);
  }
}

/**
 * Clears all saved generation history.
 */
export function clearGenerationHistory(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;

  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(HISTORY_CHANGE_EVENT, { detail: [] }));
  } catch (err) {
    console.error('Failed to clear generation history:', err);
  }
}
