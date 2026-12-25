// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { LanguageProvider } from '../../src/i18n/LanguageContext';
import CVPreview from '../../src/components/preview/CVPreview';
import type { CVData, PlantillaId } from '../../src/types';
import { PALETAS, PLANTILLAS } from '../../src/data';
import { TEMPLATES } from '../../src/templates';

const data: CVData = {
  datosPersonales: {
    nombre: 'Bily Álvarez',
    cedula: '00000000',
    ciudad: 'Ciudad',
    telefono: '000 000 0000',
    correo: 'correo@ejemplo.com',
    linkedin: 'https://linkedin.com/in/usuario/',
  },
  perfil: { titulo: 'Profesión', resumen: 'Resumen profesional.' },
  formacion: [{ id: 'f1', institucion: 'Institución', titulo: 'Título académico', anioInicio: '2010', anioFin: '2014', enCurso: false }],
  experiencia: [
    { id: 'e1', empresa: 'Empresa 1', cargo: 'Empleo 1', ciudad: 'Ciudad', fechas: '0000 — 0000', funciones: [{ id: 'fn1', texto: 'Función o logro' }] },
  ],
  competencias: ['Competencia 1'],
  habilidadesTecnicas: [{ id: 'h1', herramienta: 'Herramienta 1', descripcion: 'Avanzado' }],
  idiomas: [{ id: 'i1', nombre: 'Idioma 1', nivel: 'B2' }],
  certificaciones: [{ id: 'c1', curso: 'Certificación', institucion: 'Institución' }],
};

const renderCV = (d: CVData, plantilla: PlantillaId = 'moderno', idioma: 'es' | 'en' = 'es') =>
  render(
    <LanguageProvider idioma={idioma}>
      <CVPreview data={d} paleta={PALETAS[0]} plantilla={plantilla} tipografia="sans" />
    </LanguageProvider>
  );

describe('CVPreview', () => {
  afterEach(() => cleanup());

  it('renderiza datos personales y perfil', () => {
    renderCV(data);
    expect(screen.getByText('Bily Álvarez')).toBeTruthy();
    expect(screen.getByText('Profesión')).toBeTruthy();
    expect(screen.getByText(/C\.I\. 00000000/)).toBeTruthy();
    expect(screen.getByText('linkedin.com/in/usuario')).toBeTruthy();
  });

  it('renderiza secciones de contenido y barra lateral', () => {
    renderCV(data);
    expect(screen.getByText('Experiencia laboral')).toBeTruthy();
    expect(screen.getByText('Competencias')).toBeTruthy();
    expect(screen.getByText('Competencia 1')).toBeTruthy();
    expect(screen.getByText('Idioma 1')).toBeTruthy();
    expect(screen.getByText('Función o logro')).toBeTruthy();
  });

  it('muestra un marcador cuando faltan datos', () => {
    renderCV({ ...data, datosPersonales: { nombre: '', cedula: '', ciudad: '', telefono: '', correo: '' } });
    expect(screen.getByText('Tu nombre')).toBeTruthy();
  });

  it('traduce los títulos al inglés', () => {
    renderCV(data, 'elegante', 'en');
    expect(screen.getByText('Work experience')).toBeTruthy();
  });

  it('la plantilla Clásico pone el contacto en la cabecera', () => {
    const { container } = renderCV(data, 'clasico');
    expect(container.querySelector('.cv-contact-line')?.textContent).toContain('correo@ejemplo.com');
    expect(container.querySelector('.cv-side')).toBeNull();
  });

  it('omite elementos vacíos', () => {
    renderCV({ ...data, experiencia: [{ id: 'x', empresa: '', cargo: '', ciudad: '', fechas: '', funciones: [] }] });
    expect(screen.queryByText('Experiencia laboral')).toBeNull();
  });

  it.each(PLANTILLAS)('la plantilla %s muestra todo el contenido', (id) => {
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
