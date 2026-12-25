import type { CVData, Idioma } from './types';
import { uid } from './utils/ids';

export function sampleCV(idioma: Idioma): CVData {
  const es = idioma === 'es';
  const funcion = es ? 'Descripción de una función o logro en este empleo.' : 'Description of a duty or achievement in this job.';
  return {
    datosPersonales: {
      nombre: 'Bily Álvarez',
      cedula: '000-0000000-0',
      ciudad: es ? 'Ciudad, País' : 'City, Country',
      telefono: '000 000 0000',
      correo: 'correo@ejemplo.com',
      direccion: '',
      sitioWeb: 'www.ejemplo.com',
      linkedin: 'linkedin.com/in/usuario',
    },
    perfil: {
      titulo: es ? 'Profesión' : 'Profession',
      resumen: es
        ? 'Resumen profesional. Describe en dos o tres frases tu experiencia, tus fortalezas y lo que aportas a la empresa.'
        : 'Professional summary. Describe in two or three sentences your experience, your strengths and what you bring to the company.',
    },
    experiencia: [1, 2].map((n) => ({
      id: uid('exp'),
      empresa: es ? `Empresa ${n}` : `Company ${n}`,
      cargo: es ? `Empleo ${n}` : `Job ${n}`,
      ciudad: es ? 'Ciudad, País' : 'City, Country',
      fechas: '0000 — 0000',
      funciones: [
        { id: uid('fn'), texto: funcion },
        { id: uid('fn'), texto: funcion },
      ],
    })),
    formacion: [
      {
        id: uid('edu'),
        institucion: es ? 'Institución educativa' : 'Educational institution',
        titulo: es ? 'Título académico' : 'Academic degree',
        anioInicio: '0000',
        anioFin: '0000',
        enCurso: false,
      },
    ],
    competencias: [1, 2, 3].map((n) => (es ? `Competencia ${n}` : `Skill ${n}`)),
    habilidadesTecnicas: [1, 2, 3].map((n) => ({
      id: uid('hab'),
      herramienta: es ? `Herramienta ${n}` : `Tool ${n}`,
      descripcion: es ? 'Nivel' : 'Level',
    })),
    idiomas: [
      { id: uid('idi'), nombre: es ? 'Idioma 1' : 'Language 1', nivel: es ? 'Nativo' : 'Native' },
      { id: uid('idi'), nombre: es ? 'Idioma 2' : 'Language 2', nivel: es ? 'Intermedio' : 'Intermediate' },
    ],
    certificaciones: [{ id: uid('cer'), curso: es ? 'Certificación' : 'Certification', institucion: es ? 'Institución' : 'Institution' }],
  };
}
