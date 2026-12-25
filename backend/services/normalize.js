const { TEMPLATES, TEMPLATE_IDS } = require('./templates');
const { LEGACY_TEMPLATES } = require('./legacy');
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
  return Boolean(d && typeof d === 'object' && d.personal && typeof d.personal === 'object');
}

function normalizeData(raw) {
  const dp = raw.personal || {};
  const pf = raw.profile || {};
  return {
    personal: {
      name: str(dp.name),
      idNumber: str(dp.idNumber),
      city: str(dp.city),
      phone: str(dp.phone),
      email: str(dp.email),
      address: str(dp.address),
      website: str(dp.website),
      linkedin: str(dp.linkedin),
    },
    profile: { title: str(pf.title), summary: str(pf.summary) },
    experience: list(raw.experience)
      .map((e) => ({
        company: str(e.company),
        position: str(e.position),
        city: str(e.city),
        dates: str(e.dates),
        duties: list(e.duties).map((f) => str(f.text).trim()).filter(Boolean),
      }))
      .filter((e) => e.position || e.company),
    education: list(raw.education)
      .map((f) => ({
        institution: str(f.institution),
        title: str(f.title),
        startYear: str(f.startYear),
        endYear: str(f.endYear),
        inProgress: Boolean(f.inProgress),
      }))
      .filter((f) => f.title || f.institution),
    competencies: (Array.isArray(raw.competencies) ? raw.competencies : []).slice(0, MAX_ITEMS).map(str).filter(Boolean),
    technicalSkills: list(raw.technicalSkills)
      .map((h) => ({ tool: str(h.tool), description: str(h.description) }))
      .filter((h) => h.tool),
    languages: list(raw.languages).map((i) => ({ name: str(i.name), level: str(i.level) })).filter((i) => i.name),
    certifications: list(raw.certifications)
      .map((c) => ({ course: str(c.course), institution: str(c.institution) }))
      .filter((c) => c.course),
  };
}

function normalizeOptions(palette, settings) {
  const s = settings && typeof settings === 'object' ? settings : {};
  const requested = LEGACY_TEMPLATES[s.template] || s.template;
  const template = TEMPLATE_IDS.includes(requested) ? requested : 'modern';
  const font = ['sans', 'serif', 'mono'].includes(s.font) ? s.font : 'sans';
  const lang = s.lang === 'en' ? 'en' : 'es';
  const input = (palette && palette.colors) || {};
  const colors = {};
  for (const k of Object.keys(DEFAULT_COLORS)) colors[k] = HEX.test(input[k] || '') ? input[k] : DEFAULT_COLORS[k];
  return { template, font, lang, colors: TEMPLATES[template].mono ? MONO : colors };
}

function fileName(data, ext) {
  const base = (data.personal.name || 'cv')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `CV-${base || 'cv'}.${ext}`;
}

const displayUrl = (u) => u.trim().replace(/^https?:\/\//i, '').replace(/\/$/, '');

const formatIdNumber = (v, prefix) => {
  const t = v.trim();
  if (!t) return '';
  return t.toUpperCase().startsWith(prefix.toUpperCase()) ? t : `${prefix} ${t}`;
};

module.exports = { isValidData, normalizeData, normalizeOptions, fileName, displayUrl, formatIdNumber };
