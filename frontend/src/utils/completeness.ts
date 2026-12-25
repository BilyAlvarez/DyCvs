import type { CVData, SectionKey } from '../types';
import { isValidEmail } from './format';

export const SECTION_ORDER: SectionKey[] = [
  'personal',
  'profile',
  'experience',
  'education',
  'competencies',
  'skills',
  'languages',
  'certifications',
];

export function sectionStatus(data: CVData): Record<SectionKey, boolean> {
  const dp = data.personal;
  return {
    personal: Boolean(dp.name.trim() && isValidEmail(dp.email) && dp.phone.trim()),
    profile: Boolean(data.profile.title.trim() && data.profile.summary.trim().length >= 40),
    experience: data.experience.some((e) => e.position.trim() && e.company.trim()),
    education: data.education.some((f) => f.title.trim() && f.institution.trim()),
    competencies: data.competencies.length >= 3,
    skills: data.technicalSkills.some((h) => h.tool.trim()),
    languages: data.languages.some((i) => i.name.trim()),
    certifications: data.certifications.some((c) => c.course.trim()),
  };
}

const WEIGHTS: Record<SectionKey, number> = {
  personal: 25,
  profile: 20,
  experience: 20,
  education: 15,
  competencies: 8,
  skills: 5,
  languages: 4,
  certifications: 3,
};

export function completeness(data: CVData): number {
  const st = sectionStatus(data);
  return SECTION_ORDER.reduce((acc, k) => acc + (st[k] ? WEIGHTS[k] : 0), 0);
}
