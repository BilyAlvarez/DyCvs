import type { CVData, CVSettings } from '../types';
import { TEMPLATES } from '../templates';
import { emptyCV, DEFAULT_SETTINGS, PALETAS } from '../data';
import { uid } from './ids';

export const STORAGE_VERSION = 3;

type Loose = Record<string, unknown>;

const arr = (v: unknown): Loose[] => (Array.isArray(v) ? (v as Loose[]) : []);
const str = (v: unknown): string => (typeof v === 'string' ? v : v == null ? '' : String(v));

export function normalizeData(raw: unknown): CVData {
  const base = emptyCV();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Loose;
  const dp = (r.datosPersonales ?? {}) as Loose;
  const pf = (r.perfil ?? {}) as Loose;

  return {
    datosPersonales: {
      nombre: str(dp.nombre),
      cedula: str(dp.cedula),
      ciudad: str(dp.ciudad),
      telefono: str(dp.telefono),
      correo: str(dp.correo),
      direccion: str(dp.direccion),
      sitioWeb: str(dp.sitioWeb),
      linkedin: str(dp.linkedin),
    },
    perfil: { titulo: str(pf.titulo), resumen: str(pf.resumen) },
    formacion: arr(r.formacion).map((f) => ({
      id: str(f.id) || uid('edu'),
      institucion: str(f.institucion),
      titulo: str(f.titulo),
      anioInicio: str(f.anioInicio),
      anioFin: str(f.anioFin),
      enCurso: Boolean(f.enCurso),
    })),
    experiencia: arr(r.experiencia).map((e) => ({
      id: str(e.id) || uid('exp'),
      empresa: str(e.empresa),
      cargo: str(e.cargo),
      ciudad: str(e.ciudad),
      fechas: str(e.fechas),
      funciones: arr(e.funciones).map((f) => ({ id: str(f.id) || uid('fn'), texto: str(f.texto) })),
    })),
    competencias: Array.isArray(r.competencias) ? (r.competencias as unknown[]).map(str).filter(Boolean) : [],
    habilidadesTecnicas: arr(r.habilidadesTecnicas).map((h) => ({
      id: str(h.id) || uid('hab'),
      herramienta: str(h.herramienta),
      descripcion: str(h.descripcion),
    })),
    idiomas: arr(r.idiomas).map((i) => ({ id: str(i.id) || uid('idi'), nombre: str(i.nombre), nivel: str(i.nivel) })),
    certificaciones: arr(r.certificaciones).map((c) => ({
      id: str(c.id) || uid('cer'),
      curso: str(c.curso),
      institucion: str(c.institucion),
    })),
  };
}

export function normalizeSettings(raw: unknown): CVSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SETTINGS };
  const r = raw as Partial<CVSettings>;
  return {
    paleta: r.paleta && typeof r.paleta === 'object' && r.paleta.colors ? r.paleta : PALETAS[0],
    plantilla: (r.plantilla as string) in TEMPLATES ? (r.plantilla as CVSettings['plantilla']) : 'moderno',
    tipografia: ['sans', 'serif', 'mono'].includes(r.tipografia as string) ? (r.tipografia as CVSettings['tipografia']) : 'sans',
    idioma: r.idioma === 'en' ? 'en' : 'es',
    modo: r.modo === 'wizard' ? 'wizard' : 'form',
    tema: r.tema === 'light' || r.tema === 'dark' ? r.tema : 'system',
  };
}
