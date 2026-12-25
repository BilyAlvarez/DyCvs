const { TEMPLATES, TEMPLATE_IDS } = require('./templates');
const MAX = 2000;
const MAX_ITEMS = 50;

const str = (v) => (typeof v === 'string' ? v.slice(0, MAX) : v == null ? '' : String(v).slice(0, MAX));
const list = (v) => (Array.isArray(v) ? v.slice(0, MAX_ITEMS).filter((x) => x && typeof x === 'object') : []);

const HEX = /^#[0-9a-f]{3}([0-9a-f]{3})?$/i;
const DEFAULT_COLORS = {
  primary: '#00838F',
  accent: '#FF7043',
  background: '#F8F9FA',
  text: '#212121',
  sidebar: '#006064',
  textLight: '#FFFFFF',
};
const MONO = {
  primary: '#111111',
  accent: '#111111',
  background: '#FFFFFF',
  text: '#111111',
  sidebar: '#FFFFFF',
  textLight: '#111111',
};

function isValidData(d) {
  return Boolean(d && typeof d === 'object' && d.datosPersonales && typeof d.datosPersonales === 'object');
}

function normalizeData(raw) {
  const dp = raw.datosPersonales || {};
  const pf = raw.perfil || {};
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
    experiencia: list(raw.experiencia)
      .map((e) => ({
        empresa: str(e.empresa),
        cargo: str(e.cargo),
        ciudad: str(e.ciudad),
        fechas: str(e.fechas),
        funciones: list(e.funciones).map((f) => str(f.texto).trim()).filter(Boolean),
      }))
      .filter((e) => e.cargo || e.empresa),
    formacion: list(raw.formacion)
      .map((f) => ({
        institucion: str(f.institucion),
        titulo: str(f.titulo),
        anioInicio: str(f.anioInicio),
        anioFin: str(f.anioFin),
        enCurso: Boolean(f.enCurso),
      }))
      .filter((f) => f.titulo || f.institucion),
    competencias: (Array.isArray(raw.competencias) ? raw.competencias : []).slice(0, MAX_ITEMS).map(str).filter(Boolean),
    habilidadesTecnicas: list(raw.habilidadesTecnicas)
      .map((h) => ({ herramienta: str(h.herramienta), descripcion: str(h.descripcion) }))
      .filter((h) => h.herramienta),
    idiomas: list(raw.idiomas).map((i) => ({ nombre: str(i.nombre), nivel: str(i.nivel) })).filter((i) => i.nombre),
    certificaciones: list(raw.certificaciones)
      .map((c) => ({ curso: str(c.curso), institucion: str(c.institucion) }))
      .filter((c) => c.curso),
  };
}

function normalizeOptions(paleta, settings) {
  const s = settings && typeof settings === 'object' ? settings : {};
  const plantilla = TEMPLATE_IDS.includes(s.plantilla) ? s.plantilla : 'moderno';
  const tipografia = ['sans', 'serif', 'mono'].includes(s.tipografia) ? s.tipografia : 'sans';
  const idioma = s.idioma === 'en' ? 'en' : 'es';
  const input = (paleta && paleta.colors) || {};
  const colors = {};
  for (const k of Object.keys(DEFAULT_COLORS)) colors[k] = HEX.test(input[k] || '') ? input[k] : DEFAULT_COLORS[k];
  return { plantilla, tipografia, idioma, colors: TEMPLATES[plantilla].mono ? MONO : colors };
}

function fileName(data, ext) {
  const base = (data.datosPersonales.nombre || 'cv')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `CV-${base || 'cv'}.${ext}`;
}

const displayUrl = (u) => u.trim().replace(/^https?:\/\//i, '').replace(/\/$/, '');

const formatCedula = (v, prefix) => {
  const t = v.trim();
  if (!t) return '';
  return t.toUpperCase().startsWith(prefix.toUpperCase()) ? t : `${prefix} ${t}`;
};

module.exports = { isValidData, normalizeData, normalizeOptions, fileName, displayUrl, formatCedula };
