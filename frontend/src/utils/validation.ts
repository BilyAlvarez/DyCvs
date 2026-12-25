import type { CVData, SectionKey } from '../types';
import type { Dict } from '../i18n/translations';
import { SECTION_ORDER } from './completeness';
import { isValidEmail, isValidPhone, isValidUrl } from './format';

const empty = (v?: string) => !v || !v.trim();

export function yearError(start: string, end: string, t: Dict): string | null {
  const year = new Date().getFullYear() + 10;
  if (end && end !== '0000' && (end.length !== 4 || Number(end) < 1940 || Number(end) > year)) return t.form.invalidYear;
  if (start && end && Number(end) < Number(start)) return t.form.endBeforeStart;
  return null;
}

export function validateSection(section: SectionKey, data: CVData, t: Dict): string[] {
  const f = t.form;
  const out: string[] = [];
  const need = (cond: boolean, label: string) => cond && out.push(label);

  switch (section) {
    case 'personal': {
      const dp = data.datosPersonales;
      need(empty(dp.nombre), f.name);
      need(empty(dp.correo) || !isValidEmail(dp.correo), f.email);
      need(empty(dp.telefono) || !isValidPhone(dp.telefono), f.phone);
      need(!empty(dp.linkedin) && !isValidUrl(dp.linkedin ?? ''), f.linkedin);
      need(!empty(dp.sitioWeb) && !isValidUrl(dp.sitioWeb ?? ''), f.website);
      break;
    }
    case 'experiencia':
      data.experiencia.forEach((e, i) => {
        const n = ` (${i + 1})`;
        need(empty(e.cargo), f.position + n);
        need(empty(e.empresa), f.company + n);
        need(empty(e.fechas), f.dates + n);
      });
      break;
    case 'formacion':
      data.formacion.forEach((e, i) => {
        const n = ` (${i + 1})`;
        need(empty(e.titulo), f.degree + n);
        need(empty(e.institucion), f.institution + n);
        need(e.anioInicio.length !== 4, f.startYear + n);
        need(!e.enCurso && (e.anioFin.length !== 4 || yearError(e.anioInicio, e.anioFin, t) !== null), f.endYear + n);
      });
      break;
    case 'habilidades':
      data.habilidadesTecnicas.forEach((h, i) => need(empty(h.herramienta), `${f.tool} (${i + 1})`));
      break;
    case 'idiomas':
      data.idiomas.forEach((l, i) => {
        need(empty(l.nombre), `${f.language} (${i + 1})`);
        need(empty(l.nivel), `${f.level} (${i + 1})`);
      });
      break;
    case 'certificaciones':
      data.certificaciones.forEach((c, i) => need(empty(c.curso), `${f.course} (${i + 1})`));
      break;
    case 'perfil':
    case 'competencias':
      break;
  }
  return out;
}

export function firstInvalidSection(data: CVData, t: Dict): SectionKey | null {
  return SECTION_ORDER.find((s) => validateSection(s, data, t).length > 0) ?? null;
}
