// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { LanguageProvider } from '../../src/i18n/LanguageContext';
import CVPreview from '../../src/components/preview/CVPreview';
import type { CVData, TemplateId } from '../../src/types';
import { PALETTES, TEMPLATE_LIST } from '../../src/data';
import { TEMPLATES } from '../../src/templates';

const data: CVData = {
  personal: {
    name: 'Bily Álvarez',
    idNumber: '00000000',
    city: 'Ciudad',
    phone: '000 000 0000',
    email: 'correo@ejemplo.com',
    linkedin: 'https://linkedin.com/in/usuario/',
  },
  profile: { title: 'Profesión', summary: 'Resumen profesional.' },
  education: [{ id: 'f1', institution: 'Institución', title: 'Título académico', startYear: '2010', endYear: '2014', inProgress: false }],
  experience: [
    { id: 'e1', company: 'Empresa 1', position: 'Empleo 1', city: 'Ciudad', dates: '0000 — 0000', duties: [{ id: 'fn1', text: 'Función o logro' }] },
  ],
  competencies: ['Competencia 1'],
  technicalSkills: [{ id: 'h1', tool: 'Herramienta 1', description: 'Avanzado' }],
  languages: [{ id: 'i1', name: 'Idioma 1', level: 'B2' }],
  certifications: [{ id: 'c1', course: 'Certificación', institution: 'Institución' }],
};

const renderCV = (d: CVData, template: TemplateId = 'modern', lang: 'es' | 'en' = 'es') =>
  render(
    <LanguageProvider lang={lang}>
      <CVPreview data={d} palette={PALETTES[0]} template={template} font="sans" />
    </LanguageProvider>
  );

describe('CVPreview', () => {
  afterEach(() => cleanup());

  it('renders personal details and profile', () => {
    renderCV(data);
    expect(screen.getByText('Bily Álvarez')).toBeTruthy();
    expect(screen.getByText('Profesión')).toBeTruthy();
    expect(screen.getByText(/C\.I\. 00000000/)).toBeTruthy();
    expect(screen.getByText('linkedin.com/in/usuario')).toBeTruthy();
  });

  it('renders content sections and sidebar', () => {
    renderCV(data);
    expect(screen.getByText('Experiencia laboral')).toBeTruthy();
    expect(screen.getByText('Competencias')).toBeTruthy();
    expect(screen.getByText('Competencia 1')).toBeTruthy();
    expect(screen.getByText('Idioma 1')).toBeTruthy();
    expect(screen.getByText('Función o logro')).toBeTruthy();
  });

  it('shows a placeholder when data is missing', () => {
    renderCV({ ...data, personal: { name: '', idNumber: '', city: '', phone: '', email: '' } });
    expect(screen.getByText('Tu nombre')).toBeTruthy();
  });

  it('translates the headings to English', () => {
    renderCV(data, 'elegant', 'en');
    expect(screen.getByText('Work experience')).toBeTruthy();
  });

  it('the Classic template puts the contact details in the header', () => {
    const { container } = renderCV(data, 'classic');
    expect(container.querySelector('.cv-contact-line')?.textContent).toContain('correo@ejemplo.com');
    expect(container.querySelector('.cv-side')).toBeNull();
  });

  it('skips empty items', () => {
    renderCV({ ...data, experience: [{ id: 'x', company: '', position: '', city: '', dates: '', duties: [] }] });
    expect(screen.queryByText('Experiencia laboral')).toBeNull();
  });

  it.each(TEMPLATE_LIST)('template %s renders all the content', (id) => {
    const { container } = renderCV(data, id);
    expect(container.querySelector(`.cv-${id}`)).toBeTruthy();
    expect(screen.getByText('Bily Álvarez')).toBeTruthy();
    expect(screen.getByText('Función o logro')).toBeTruthy();
    expect(screen.getByText('Certificación')).toBeTruthy();
    const single = TEMPLATES[id].layout === 'single';
    expect(!!container.querySelector('.cv-side')).toBe(!single);
    expect(!!container.querySelector('.cv-contact-line')).toBe(single);
  });
});
