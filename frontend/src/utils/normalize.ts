import type { CVData, CVSettings } from '../types';
import { TEMPLATES } from '../templates';
import { emptyCV, DEFAULT_SETTINGS, PALETTES } from '../data';
import { uid } from './ids';
import { LEGACY_PALETTES, LEGACY_TEMPLATES, migrateKeys } from './legacy';

export const STORAGE_VERSION = 4;

type Loose = Record<string, unknown>;

const arr = (v: unknown): Loose[] => (Array.isArray(v) ? (v as Loose[]) : []);
const str = (v: unknown): string => (typeof v === 'string' ? v : v == null ? '' : String(v));

export function normalizeData(raw: unknown): CVData {
  const base = emptyCV();
  if (!raw || typeof raw !== 'object') return base;
  const r = migrateKeys(raw) as Loose;
  const dp = (r.personal ?? {}) as Loose;
  const pf = (r.profile ?? {}) as Loose;

  return {
    personal: {
      name: str(dp.name),
      idNumber: str(dp.idNumber),
      city: str(dp.city),
      phone: str(dp.phone),
      email: str(dp.email),
      address: str(dp.address),
      website: str(dp.website),
      linkedin: str(dp.linkedin),
    },
    profile: { title: str(pf.title), summary: str(pf.summary) },
    education: arr(r.education).map((f) => ({
      id: str(f.id) || uid('edu'),
      institution: str(f.institution),
      title: str(f.title),
      startYear: str(f.startYear),
      endYear: str(f.endYear),
      inProgress: Boolean(f.inProgress),
    })),
    experience: arr(r.experience).map((e) => ({
      id: str(e.id) || uid('exp'),
      company: str(e.company),
      position: str(e.position),
      city: str(e.city),
      dates: str(e.dates),
      duties: arr(e.duties).map((f) => ({ id: str(f.id) || uid('fn'), text: str(f.text) })),
    })),
    competencies: Array.isArray(r.competencies) ? (r.competencies as unknown[]).map(str).filter(Boolean) : [],
    technicalSkills: arr(r.technicalSkills).map((h) => ({
      id: str(h.id) || uid('skill'),
      tool: str(h.tool),
      description: str(h.description),
    })),
    languages: arr(r.languages).map((i) => ({ id: str(i.id) || uid('lang'), name: str(i.name), level: str(i.level) })),
    certifications: arr(r.certifications).map((c) => ({
      id: str(c.id) || uid('cert'),
      course: str(c.course),
      institution: str(c.institution),
    })),
  };
}

export function normalizeSettings(raw: unknown): CVSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SETTINGS };
  const r = migrateKeys(raw) as Partial<CVSettings>;
  const template = LEGACY_TEMPLATES[r.template as string] ?? (r.template as string);
  const legacyPalette = r.palette && LEGACY_PALETTES[r.palette.id] ? PALETTES.find((p) => p.id === LEGACY_PALETTES[r.palette!.id]) : undefined;
  return {
    palette: legacyPalette ?? (r.palette && typeof r.palette === 'object' && r.palette.colors ? r.palette : PALETTES[0]),
    template: template in TEMPLATES ? (template as CVSettings['template']) : 'modern',
    font: ['sans', 'serif', 'mono'].includes(r.font as string) ? (r.font as CVSettings['font']) : 'sans',
    lang: r.lang === 'en' ? 'en' : 'es',
    mode: r.mode === 'wizard' ? 'wizard' : 'form',
    theme: r.theme === 'light' || r.theme === 'dark' ? r.theme : 'system',
  };
}
