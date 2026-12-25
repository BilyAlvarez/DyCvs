import type { CVData, SectionKey } from '../types';
import { isValidEmail } from './format';

export const SECTION_ORDER: SectionKey[] = [
  'personal',
  'perfil',
  'experiencia',
  'formacion',
  'competencias',
  'habilidades',
  'idiomas',
  'certificaciones',
];

export function sectionStatus(data: CVData): Record<SectionKey, boolean> {
  const dp = data.datosPersonales;
  return {
    personal: Boolean(dp.nombre.trim() && isValidEmail(dp.correo) && dp.telefono.trim()),
    perfil: Boolean(data.perfil.titulo.trim() && data.perfil.resumen.trim().length >= 40),
    experiencia: data.experiencia.some((e) => e.cargo.trim() && e.empresa.trim()),
    formacion: data.formacion.some((f) => f.titulo.trim() && f.institucion.trim()),
    competencias: data.competencias.length >= 3,
    habilidades: data.habilidadesTecnicas.some((h) => h.herramienta.trim()),
    idiomas: data.idiomas.some((i) => i.nombre.trim()),
    certificaciones: data.certificaciones.some((c) => c.curso.trim()),
  };
}

const PESOS: Record<SectionKey, number> = {
  personal: 25,
  perfil: 20,
  experiencia: 20,
  formacion: 15,
  competencias: 8,
  habilidades: 5,
  idiomas: 4,
  certificaciones: 3,
};

export function completeness(data: CVData): number {
  const st = sectionStatus(data);
  return SECTION_ORDER.reduce((acc, k) => acc + (st[k] ? PESOS[k] : 0), 0);
}
