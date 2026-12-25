const LEGACY_KEYS: Record<string, string> = {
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

export const LEGACY_TEMPLATES: Record<string, string> = {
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

export const LEGACY_PALETTES: Record<string, string> = {
  'bosque-mostaza': 'forest-mustard',
  'grafito-turquesa': 'graphite-turquoise',
  'vino-oro': 'wine-gold',
  'indigo-ambar': 'indigo-amber',
  'oceano-arena': 'ocean-sand',
  'mono-blanco': 'mono-white',
  'mono-gris': 'mono-gray',
};

export function migrateKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(migrateKeys);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [LEGACY_KEYS[k] ?? k, migrateKeys(v)]));
}
