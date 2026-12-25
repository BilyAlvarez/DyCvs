import type { PlantillaId, Tipografia } from './types';

interface TemplateDef {
  layout: 'sidebar' | 'single';
  mono?: boolean;
  font?: Tipografia;
}

export const TEMPLATES: Record<PlantillaId, TemplateDef> = {
  moderno: { layout: 'sidebar' },
  elegante: { layout: 'sidebar' },
  clasico: { layout: 'single', mono: true, font: 'serif' },
  minimalista: { layout: 'single' },
  ejecutivo: { layout: 'single', font: 'serif' },
  compacto: { layout: 'sidebar' },
  creativo: { layout: 'sidebar' },
  tecnico: { layout: 'sidebar' },
  cronologico: { layout: 'single' },
};

export const templateFont = (id: PlantillaId): Tipografia => TEMPLATES[id].font ?? 'sans';
