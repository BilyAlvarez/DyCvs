// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { render, screen, cleanup, fireEvent, act, within } from '@testing-library/react';
import App from '../../src/App';

const wait = (ms: number) => act(() => new Promise((r) => setTimeout(r, ms)));

const openNew = () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /Nuevo CV/ }));
};

describe('Pantalla de inicio', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('muestra la bienvenida, las acciones y las plantillas', () => {
    render(<App />);
    expect(screen.getByText('¿Qué CV vamos a crear hoy?')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Desde un ejemplo/ })).toBeTruthy();
    expect(screen.getAllByText('Usar plantilla').length).toBe(9);
  });

  it('crear desde una plantilla abre el asistente con esa plantilla', () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /Clásico/ })[0]);
    expect(screen.getByText('Crea tu CV paso a paso')).toBeTruthy();
    expect(document.querySelector('.workspace .cv-clasico')).toBeTruthy();
  });

  it('el ejemplo crea un borrador que aparece al volver al inicio y se puede renombrar', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Desde un ejemplo/ }));
    expect(screen.getAllByRole('tab', { name: /Datos personales/ }).length).toBe(1);
    fireEvent.click(screen.getAllByRole('button', { name: 'Inicio' })[0]);
    const card = screen.getByRole('heading', { name: 'Bily Álvarez' }).closest('li') as HTMLElement;
    fireEvent.click(within(card).getByRole('button', { name: /Cambiar nombre/ }));
    const input = within(card).getByLabelText('Cambiar nombre');
    fireEvent.change(input, { target: { value: 'CV para banca' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByRole('heading', { name: 'CV para banca' })).toBeTruthy();
    await wait(50);
    expect(localStorage.getItem('dynamiccvs_drafts')).toContain('CV para banca');
  });

  it('guarda las preferencias de idioma aparte', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^Idioma:/ }));
    expect(screen.getByText('What CV are we creating today?')).toBeTruthy();
    expect(localStorage.getItem('dynamiccvs_prefs')).toContain('"en"');
  });
});

describe('Editor', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('refleja en la vista previa lo que se escribe y deshace y rehace con los botones', async () => {
    openNew();
    const nombre = screen.getAllByLabelText(/Nombre completo/)[0] as HTMLInputElement;
    fireEvent.change(nombre, { target: { value: 'Luis Gómez' } });
    expect(screen.getAllByText('Luis Gómez').length).toBeGreaterThan(0);
    const undo = screen.getByRole('button', { name: /Deshacer/ }) as HTMLButtonElement;
    expect(undo.disabled).toBe(false);
    fireEvent.click(undo);
    expect(screen.queryAllByText('Luis Gómez').length).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: /Rehacer/ }));
    expect(screen.getAllByText('Luis Gómez').length).toBeGreaterThan(0);
  });

  it('el asistente no avanza si faltan campos obligatorios y avisa en un toast', () => {
    openNew();
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(screen.getByText(/Completa o corrige: Nombre completo, Correo electrónico, Teléfono/)).toBeTruthy();
    expect(screen.getAllByText('Este campo es obligatorio').length).toBeGreaterThan(0);
    expect(screen.getByText('Datos personales', { selector: 'h2' })).toBeTruthy();
  });

  it('aplica máscaras al teléfono y al documento', () => {
    openNew();
    const tel = screen.getAllByLabelText(/Teléfono/)[0] as HTMLInputElement;
    fireEvent.change(tel, { target: { value: '+18095550123' } });
    expect(tel.value).toBe('+1 809 555 0123');
    const doc = screen.getAllByLabelText(/Documento de identidad/)[0] as HTMLInputElement;
    fireEvent.change(doc, { target: { value: '00112345678' } });
    expect(doc.value).toBe('001-1234567-8');
  });

  it('saltar el asistente abre las pestañas de edición', () => {
    openNew();
    fireEvent.click(screen.getByRole('button', { name: 'Saltar al editor' }));
    const tab = screen.getByRole('tab', { name: /Experiencia laboral/ });
    fireEvent.click(tab);
    expect(tab.getAttribute('aria-selected')).toBe('true');
  });

  it('confirma en un modal antes de vaciar el CV', async () => {
    openNew();
    fireEvent.change(screen.getAllByLabelText(/Nombre completo/)[0], { target: { value: 'Ana' } });
    fireEvent.click(screen.getByRole('button', { name: 'Más opciones' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Empezar de cero' }));
    expect(screen.getByText('¿Empezar de cero?')).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Borrar datos' }));
    });
    expect((screen.getAllByLabelText(/Nombre completo/)[0] as HTMLInputElement).value).toBe('');
  });

  it('conserva los datos del borrador en localStorage', async () => {
    openNew();
    fireEvent.change(screen.getAllByLabelText(/Nombre completo/)[0], { target: { value: 'Analista' } });
    await wait(500);
    expect(localStorage.getItem('dynamiccvs_drafts')).toContain('Analista');
  });
});

describe('Buscador de borradores', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('filtra sin importar acentos ni mayúsculas y por empresa', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Desde un ejemplo/ }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Inicio' })[0]);
    const search = screen.getByRole('searchbox');
    fireEvent.change(search, { target: { value: 'ALVAREZ bily' } });
    expect(screen.getByRole('heading', { name: 'Bily Álvarez' })).toBeTruthy();
    fireEvent.change(search, { target: { value: 'EMPRESA 2' } });
    expect(screen.getByRole('heading', { name: 'Bily Álvarez' })).toBeTruthy();
    fireEvent.change(search, { target: { value: 'zzz' } });
    expect(screen.getByText('Ningún borrador coincide con la búsqueda.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Limpiar búsqueda' }));
    expect(screen.getByRole('heading', { name: 'Bily Álvarez' })).toBeTruthy();
  });
});

describe('Lista de borradores', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('muestra cinco y carga más con el botón', async () => {
    const { createDraft } = await import('../../src/utils/drafts');
    const { sampleCV } = await import('../../src/sample');
    const drafts = Array.from({ length: 8 }, (_, i) => {
      const d = createDraft(sampleCV('es'));
      d.name = `Borrador ${i + 1}`;
      d.updatedAt = 1000 + i;
      return d;
    });
    localStorage.setItem('dynamiccvs_drafts', JSON.stringify({ version: 3, currentId: drafts[0].id, drafts }));
    render(<App />);
    expect(document.querySelectorAll('.draft-card').length).toBe(5);
    fireEvent.click(screen.getByRole('button', { name: /Ver más \(3\)/ }));
    expect(document.querySelectorAll('.draft-card').length).toBe(8);
    fireEvent.click(screen.getByRole('button', { name: /Ver menos/ }));
    expect(document.querySelectorAll('.draft-card').length).toBe(5);
  });
});

describe('Importar', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  const json = () => JSON.stringify({ data: { datosPersonales: { nombre: 'Persona Importada' } }, settings: { plantilla: 'clasico' } });

  it('importa pegando el JSON', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Importar/ }));
    fireEvent.click(screen.getByRole('tab', { name: /Pegar JSON/ }));
    const area = screen.getByRole('textbox', { name: /Pegar JSON/ });
    fireEvent.change(area, { target: { value: '{ no es json' } });
    fireEvent.click(screen.getByRole('button', { name: /^Importar$/ }));
    expect(screen.getByRole('alert').textContent).toMatch(/no es un CV válido/);
    fireEvent.change(area, { target: { value: json() } });
    fireEvent.click(screen.getByRole('button', { name: /^Importar$/ }));
    expect(document.querySelector('.workspace .cv-clasico')?.textContent).toContain('Persona Importada');
  });

  it('importa subiendo un archivo', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Importar/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Importar$/ }));
    expect(screen.getByRole('alert').textContent).toMatch(/Elige un archivo/);
    const file = new File([json()], 'mi-cv.json', { type: 'application/json' });
    fireEvent.change(screen.getByTestId('import-file'), { target: { files: [file] } });
    await screen.findByText('mi-cv.json');
    fireEvent.click(screen.getByRole('button', { name: /^Importar$/ }));
    expect(document.querySelector('.workspace')?.textContent).toContain('Persona Importada');
  });
});
