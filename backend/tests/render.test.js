const test = require('node:test');
const assert = require('node:assert');
const { renderCVHTML } = require('../services/cvPdf');
const { normalizeData, normalizeOptions } = require('../services/normalize');

const raw = {
  datosPersonales: { nombre: '<script>x</script>', correo: 'a@b.co', linkedin: 'https://linkedin.com/in/a/' },
  perfil: { titulo: 'Dev', resumen: 'Hola' },
  experiencia: [{ cargo: 'Dev', empresa: 'X', funciones: [{ texto: 'Logro' }, { texto: '' }] }, { cargo: '', empresa: '' }],
  competencias: ['Equipo'],
};

test('escapa el HTML y omite entradas vacías', () => {
  const html = renderCVHTML(normalizeData(raw), normalizeOptions(null, {}));
  assert.ok(!html.includes('<script>x'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.strictEqual((html.match(/class="cv-entry"/g) || []).length, 1);
  assert.ok(html.includes('linkedin.com/in/a<'));
});

test('usa las etiquetas del idioma y la plantilla elegida', () => {
  const html = renderCVHTML(normalizeData(raw), normalizeOptions(null, { idioma: 'en', plantilla: 'elegante' }));
  assert.ok(html.includes('Work experience'));
  assert.ok(html.includes('cv cv-elegante'));
});

test('rechaza colores que no son hexadecimales', () => {
  const opts = normalizeOptions({ colors: { primary: 'red;}body{display:none' } }, {});
  assert.strictEqual(opts.colors.primary, '#00838F');
});

test('genera todas las plantillas', () => {
  const { TEMPLATE_IDS, TEMPLATES } = require('../services/templates');
  for (const id of TEMPLATE_IDS) {
    const html = renderCVHTML(normalizeData(raw), normalizeOptions(null, { plantilla: id }));
    assert.ok(html.includes(`cv cv-${id}`), id);
    assert.strictEqual(html.includes('class="cv-side"'), TEMPLATES[id].layout === 'sidebar', id);
  }
});
