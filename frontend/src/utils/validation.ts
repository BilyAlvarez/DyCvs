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
      const dp = data.personal;
      need(empty(dp.name), f.name);
      need(empty(dp.email) || !isValidEmail(dp.email), f.email);
      need(empty(dp.phone) || !isValidPhone(dp.phone), f.phone);
      need(!empty(dp.linkedin) && !isValidUrl(dp.linkedin ?? ''), f.linkedin);
      need(!empty(dp.website) && !isValidUrl(dp.website ?? ''), f.website);
      break;
    }
    case 'experience':
      data.experience.forEach((e, i) => {
        const n = ` (${i + 1})`;
        need(empty(e.position), f.position + n);
        need(empty(e.company), f.company + n);
        need(empty(e.dates), f.dates + n);
      });
      break;
    case 'education':
      data.education.forEach((e, i) => {
        const n = ` (${i + 1})`;
        need(empty(e.title), f.degree + n);
        need(empty(e.institution), f.institution + n);
        need(e.startYear.length !== 4, f.startYear + n);
        need(!e.inProgress && (e.endYear.length !== 4 || yearError(e.startYear, e.endYear, t) !== null), f.endYear + n);
      });
      break;
    case 'skills':
      data.technicalSkills.forEach((h, i) => need(empty(h.tool), `${f.tool} (${i + 1})`));
      break;
    case 'languages':
      data.languages.forEach((l, i) => {
        need(empty(l.name), `${f.language} (${i + 1})`);
        need(empty(l.level), `${f.level} (${i + 1})`);
      });
      break;
    case 'certifications':
      data.certifications.forEach((c, i) => need(empty(c.course), `${f.course} (${i + 1})`));
      break;
    case 'profile':
    case 'competencies':
      break;
  }
  return out;
}

export function firstInvalidSection(data: CVData, t: Dict): SectionKey | null {
  return SECTION_ORDER.find((s) => validateSection(s, data, t).length > 0) ?? null;
}
