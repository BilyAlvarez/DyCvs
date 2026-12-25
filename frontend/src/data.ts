import type { CVData, CVSettings, Palette, TemplateId, FontFamily, Lang } from './types';
import { TEMPLATES } from './templates';

export const emptyCV = (): CVData => ({
  personal: {
    name: '',
    idNumber: '',
    city: '',
    phone: '',
    email: '',
    address: '',
    website: '',
    linkedin: '',
  },
  profile: { title: '', summary: '' },
  education: [],
  experience: [],
  competencies: [],
  technicalSkills: [],
  languages: [],
  certifications: [],
});

export const PALETTES: Palette[] = [
  {
    id: 'teal-coral',
    name: 'Teal & Coral',
    colors: { primary: '#00838F', accent: '#FF7043', background: '#F8F9FA', text: '#212121', sidebar: '#006064', textLight: '#FFFFFF' },
  },
  {
    id: 'forest-mustard',
    name: 'Forest & Mustard',
    colors: { primary: '#2E7D32', accent: '#FFB300', background: '#F4F6F4', text: '#1B1B1B', sidebar: '#1B5E20', textLight: '#FFFFFF' },
  },
  {
    id: 'graphite-turquoise',
    name: 'Graphite & Turquoise',
    colors: { primary: '#37474F', accent: '#26C6DA', background: '#F5F5F5', text: '#212121', sidebar: '#212121', textLight: '#FFFFFF' },
  },
  {
    id: 'wine-gold',
    name: 'Wine & Gold',
    colors: { primary: '#6D1A36', accent: '#D4AF37', background: '#F9F6F2', text: '#1A1A1A', sidebar: '#5A1428', textLight: '#FFFFFF' },
  },
  {
    id: 'indigo-amber',
    name: 'Indigo & Amber',
    colors: { primary: '#283593', accent: '#FFB300', background: '#F3F4F8', text: '#1A1A1A', sidebar: '#1A237E', textLight: '#FFFFFF' },
  },
  {
    id: 'ocean-sand',
    name: 'Ocean & Sand',
    colors: { primary: '#1565C0', accent: '#F4A261', background: '#F7F9FC', text: '#1A1A1A', sidebar: '#0D47A1', textLight: '#FFFFFF' },
  },
  {
    id: 'mono-white',
    name: 'Black & White',
    colors: { primary: '#000000', accent: '#555555', background: '#FFFFFF', text: '#111111', sidebar: '#000000', textLight: '#FFFFFF' },
  },
  {
    id: 'mono-gray',
    name: 'Gray & Graphite',
    colors: { primary: '#333333', accent: '#9CA3AF', background: '#F5F5F5', text: '#111111', sidebar: '#1F2937', textLight: '#F9F9F9' },
  },
];

export const FONT_FAMILIES: { id: FontFamily; family: string }[] = [
  { id: 'sans', family: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif" },
  { id: 'serif', family: "Georgia, 'Times New Roman', serif" },
  { id: 'mono', family: "'Courier New', monospace" },
];

export const TEMPLATE_LIST = Object.keys(TEMPLATES) as TemplateId[];

export const LANGUAGE_LEVELS = {
  es: ['Básico', 'Intermedio', 'Avanzado', 'Nativo'],
  en: ['Basic', 'Intermediate', 'Advanced', 'Native'],
} as const;

export const browserLang = (): Lang => (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en');

export const DEFAULT_SETTINGS: CVSettings = {
  palette: PALETTES[0],
  template: 'modern',
  font: 'sans',
  lang: browserLang(),
  mode: 'wizard',
  theme: 'system',
};

export const fontFamily = (t: FontFamily) => FONT_FAMILIES.find((f) => f.id === t)?.family ?? FONT_FAMILIES[0].family;
