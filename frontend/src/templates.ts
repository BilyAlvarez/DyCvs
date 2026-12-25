import type { TemplateId, FontFamily } from './types';

interface TemplateDef {
  layout: 'sidebar' | 'single';
  mono?: boolean;
  font?: FontFamily;
}

export const TEMPLATES: Record<TemplateId, TemplateDef> = {
  modern: { layout: 'sidebar' },
  elegant: { layout: 'sidebar' },
  classic: { layout: 'single', mono: true, font: 'serif' },
  minimal: { layout: 'single' },
  executive: { layout: 'single', font: 'serif' },
  compact: { layout: 'sidebar' },
  creative: { layout: 'sidebar' },
  technical: { layout: 'sidebar' },
  chronological: { layout: 'single' },
};

export const templateFont = (id: TemplateId): FontFamily => TEMPLATES[id].font ?? 'sans';
