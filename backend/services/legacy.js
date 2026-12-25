const LEGACY_KEYS = {
  datosPersonales: 'personal',
  nombre: 'name',
  cedula: 'idNumber',
  ciudad: 'city',
  telefono: 'phone',
  correo: 'email',
  direccion: 'address',
  sitioWeb: 'website',
  perfil: 'profile',
  titulo: 'title',
  resumen: 'summary',
  formacion: 'education',
  institucion: 'institution',
  anioInicio: 'startYear',
  anioFin: 'endYear',
  enCurso: 'inProgress',
  experiencia: 'experience',
  empresa: 'company',
  cargo: 'position',
  fechas: 'dates',
  funciones: 'duties',
  texto: 'text',
  competencias: 'competencies',
  habilidadesTecnicas: 'technicalSkills',
  herramienta: 'tool',
  descripcion: 'description',
  idiomas: 'languages',
  nivel: 'level',
  certificaciones: 'certifications',
  curso: 'course',
  paleta: 'palette',
  plantilla: 'template',
  tipografia: 'font',
  idioma: 'lang',
  modo: 'mode',
  tema: 'theme',
};

const LEGACY_TEMPLATES = {
  moderno: 'modern',
  elegante: 'elegant',
  clasico: 'classic',
  minimalista: 'minimal',
  ejecutivo: 'executive',
  compacto: 'compact',
  creativo: 'creative',
  tecnico: 'technical',
  cronologico: 'chronological',
};

function migrateKeys(value) {
  if (Array.isArray(value)) return value.map(migrateKeys);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [LEGACY_KEYS[k] ?? k, migrateKeys(v)]));
}

module.exports = { LEGACY_TEMPLATES, migrateKeys };
