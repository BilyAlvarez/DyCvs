import type { CVData, CVSettings, Paleta, PlantillaId, Tipografia } from './types';
import { TEMPLATES } from './templates';

export const emptyCV = (): CVData => ({
  datosPersonales: {
    nombre: '',
    cedula: '',
    ciudad: '',
    telefono: '',
    correo: '',
    direccion: '',
    sitioWeb: '',
    linkedin: '',
  },
  perfil: { titulo: '', resumen: '' },
  formacion: [],
  experiencia: [],
  competencias: [],
  habilidadesTecnicas: [],
  idiomas: [],
  certificaciones: [],
});

export const PALETAS: Paleta[] = [
  {
    id: 'teal-coral',
    name: 'Teal & Coral',
    colors: { primary: '#00838F', accent: '#FF7043', background: '#F8F9FA', text: '#212121', sidebar: '#006064', textLight: '#FFFFFF' },
  },
  {
    id: 'bosque-mostaza',
    name: 'Bosque & Mostaza',
    colors: { primary: '#2E7D32', accent: '#FFB300', background: '#F4F6F4', text: '#1B1B1B', sidebar: '#1B5E20', textLight: '#FFFFFF' },
  },
  {
    id: 'grafito-turquesa',
    name: 'Grafito & Turquesa',
    colors: { primary: '#37474F', accent: '#26C6DA', background: '#F5F5F5', text: '#212121', sidebar: '#212121', textLight: '#FFFFFF' },
  },
  {
    id: 'vino-oro',
    name: 'Vino & Oro',
    colors: { primary: '#6D1A36', accent: '#D4AF37', background: '#F9F6F2', text: '#1A1A1A', sidebar: '#5A1428', textLight: '#FFFFFF' },
  },
  {
    id: 'indigo-ambar',
    name: 'Índigo & Ámbar',
    colors: { primary: '#283593', accent: '#FFB300', background: '#F3F4F8', text: '#1A1A1A', sidebar: '#1A237E', textLight: '#FFFFFF' },
  },
  {
    id: 'oceano-arena',
    name: 'Océano & Arena',
    colors: { primary: '#1565C0', accent: '#F4A261', background: '#F7F9FC', text: '#1A1A1A', sidebar: '#0D47A1', textLight: '#FFFFFF' },
  },
  {
    id: 'mono-blanco',
    name: 'Blanco & Negro',
    colors: { primary: '#000000', accent: '#555555', background: '#FFFFFF', text: '#111111', sidebar: '#000000', textLight: '#FFFFFF' },
  },
  {
    id: 'mono-gris',
    name: 'Gris & Grafito',
    colors: { primary: '#333333', accent: '#9CA3AF', background: '#F5F5F5', text: '#111111', sidebar: '#1F2937', textLight: '#F9F9F9' },
  },
];

export const TIPOGRAFIAS: { id: Tipografia; family: string }[] = [
  { id: 'sans', family: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif" },
  { id: 'serif', family: "Georgia, 'Times New Roman', serif" },
  { id: 'mono', family: "'Courier New', monospace" },
];

export const PLANTILLAS = Object.keys(TEMPLATES) as PlantillaId[];

export const NIVELES_IDIOMA = {
  es: ['Básico', 'Intermedio', 'Avanzado', 'Nativo'],
  en: ['Basic', 'Intermediate', 'Advanced', 'Native'],
} as const;

export const DEFAULT_SETTINGS: CVSettings = {
  paleta: PALETAS[0],
  plantilla: 'moderno',
  tipografia: 'sans',
  idioma: 'es',
  modo: 'wizard',
  tema: 'system',
};

export const fontFamily = (t: Tipografia) => TIPOGRAFIAS.find((f) => f.id === t)?.family ?? TIPOGRAFIAS[0].family;
