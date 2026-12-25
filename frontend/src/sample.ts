import type { CVData, Lang } from './types';
import { uid } from './utils/ids';

export function sampleCV(lang: Lang): CVData {
  const es = lang === 'es';
  const duty = es ? 'Descripción de una función o logro en este empleo.' : 'Description of a duty or achievement in this job.';
  return {
    personal: {
      name: 'Bily Álvarez',
      idNumber: '000-0000000-0',
      city: es ? 'Ciudad, País' : 'City, Country',
      phone: '000 000 0000',
      email: es ? 'correo@ejemplo.com' : 'email@example.com',
      address: '',
      website: es ? 'www.ejemplo.com' : 'www.example.com',
      linkedin: es ? 'linkedin.com/in/usuario' : 'linkedin.com/in/username',
    },
    profile: {
      title: es ? 'Profesión' : 'Profession',
      summary: es
        ? 'Resumen profesional. Describe en dos o tres frases tu experiencia, tus fortalezas y lo que aportas a la empresa.'
        : 'Professional summary. Describe in two or three sentences your experience, your strengths and what you bring to the company.',
    },
    experience: [1, 2].map((n) => ({
      id: uid('exp'),
      company: es ? `Empresa ${n}` : `Company ${n}`,
      position: es ? `Empleo ${n}` : `Job ${n}`,
      city: es ? 'Ciudad, País' : 'City, Country',
      dates: '0000 — 0000',
      duties: [
        { id: uid('fn'), text: duty },
        { id: uid('fn'), text: duty },
      ],
    })),
    education: [
      {
        id: uid('edu'),
        institution: es ? 'Institución educativa' : 'Educational institution',
        title: es ? 'Título académico' : 'Academic degree',
        startYear: '0000',
        endYear: '0000',
        inProgress: false,
      },
    ],
    competencies: [1, 2, 3].map((n) => (es ? `Competencia ${n}` : `Skill ${n}`)),
    technicalSkills: [1, 2, 3].map((n) => ({
      id: uid('skill'),
      tool: es ? `Herramienta ${n}` : `Tool ${n}`,
      description: es ? 'Nivel' : 'Level',
    })),
    languages: [
      { id: uid('lang'), name: es ? 'Idioma 1' : 'Language 1', level: es ? 'Nativo' : 'Native' },
      { id: uid('lang'), name: es ? 'Idioma 2' : 'Language 2', level: es ? 'Intermedio' : 'Intermediate' },
    ],
    certifications: [{ id: uid('cert'), course: es ? 'Certificación' : 'Certification', institution: es ? 'Institución' : 'Institution' }],
  };
}
