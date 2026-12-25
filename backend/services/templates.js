const TEMPLATES = {
  moderno: { layout: 'sidebar' },
  elegante: { layout: 'sidebar' },
  clasico: { layout: 'single', mono: true },
  minimalista: { layout: 'single' },
  ejecutivo: { layout: 'single' },
  compacto: { layout: 'sidebar' },
  creativo: { layout: 'sidebar' },
  tecnico: { layout: 'sidebar' },
  cronologico: { layout: 'single' },
};

module.exports = { TEMPLATES, TEMPLATE_IDS: Object.keys(TEMPLATES) };
