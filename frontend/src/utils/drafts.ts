import type { CVData, CVSettings, Draft, DraftStore, Prefs } from '../types';
import { DEFAULT_SETTINGS, emptyCV } from '../data';
import { uid } from './ids';
import { normalizeData, normalizeSettings } from './normalize';
import { migrateKeys } from './legacy';

const LEGACY_KEY = 'dynamiccvs_state';

export const DRAFTS_KEY = 'dynamiccvs_drafts';
export const DRAFTS_VERSION = 4;

export function createDraft(data: CVData = emptyCV(), settings: CVSettings = { ...DEFAULT_SETTINGS }): Draft {
  const now = Date.now();
  return { id: uid('cv'), name: '', createdAt: now, updatedAt: now, data, settings };
}

function normalizeDraft(raw: unknown): Draft | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (!r.data) return null;
  const now = Date.now();
  return {
    id: typeof r.id === 'string' && r.id ? r.id : uid('cv'),
    name: typeof r.name === 'string' ? r.name.slice(0, 80) : '',
    createdAt: typeof r.createdAt === 'number' ? r.createdAt : now,
    updatedAt: typeof r.updatedAt === 'number' ? r.updatedAt : now,
    data: normalizeData(r.data),
    settings: normalizeSettings(r.settings),
  };
}

export function loadDrafts(): DraftStore {
  try {
    const raw = localStorage.getItem(DRAFTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { currentId?: string; drafts?: unknown[] };
      const drafts = (Array.isArray(parsed.drafts) ? parsed.drafts : []).map(normalizeDraft).filter((d): d is Draft => d !== null);
      if (drafts.length) {
        const currentId = drafts.some((d) => d.id === parsed.currentId) ? (parsed.currentId as string) : drafts[0].id;
        return { version: DRAFTS_VERSION, currentId, drafts };
      }
    }
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy) as { data?: unknown; settings?: unknown };
      const draft = normalizeDraft({ data: parsed.data, settings: { ...(parsed.settings as object), mode: 'form' } });
      if (draft) return { version: DRAFTS_VERSION, currentId: draft.id, drafts: [draft] };
    }
  } catch {
    return freshStore();
  }
  return freshStore();
}

function freshStore(): DraftStore {
  const draft = createDraft();
  return { version: DRAFTS_VERSION, currentId: draft.id, drafts: [draft] };
}

export function saveDrafts(store: DraftStore): boolean {
  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(store));
    localStorage.removeItem(LEGACY_KEY);
    return true;
  } catch {
    return false;
  }
}

export function draftTitle(d: Draft): string {
  return d.name.trim() || d.data.personal.name.trim() || d.data.profile.title.trim();
}

export const PREFS_KEY = 'dynamiccvs_prefs';

export function loadPrefs(fallback: Prefs): Prefs {
  try {
    const raw = migrateKeys(JSON.parse(localStorage.getItem(PREFS_KEY) ?? 'null')) as Partial<Prefs> | null;
    if (!raw) return fallback;
    return {
      lang: raw.lang === 'en' ? 'en' : raw.lang === 'es' ? 'es' : fallback.lang,
      theme: raw.theme === 'light' || raw.theme === 'dark' || raw.theme === 'system' ? raw.theme : fallback.theme,
    };
  } catch {
    return fallback;
  }
}

export function savePrefs(prefs: Prefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    return;
  }
}
