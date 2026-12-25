const TEMPLATES = {
  modern: { layout: 'sidebar' },
  elegant: { layout: 'sidebar' },
  classic: { layout: 'single', mono: true },
  minimal: { layout: 'single' },
  executive: { layout: 'single' },
  compact: { layout: 'sidebar' },
  creative: { layout: 'sidebar' },
  technical: { layout: 'sidebar' },
  chronological: { layout: 'single' },
};

module.exports = { TEMPLATES, TEMPLATE_IDS: Object.keys(TEMPLATES) };
