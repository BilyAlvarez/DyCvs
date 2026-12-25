const test = require('node:test');
const assert = require('node:assert');
const { renderCVHTML } = require('../services/cvPdf');
const { normalizeData, normalizeOptions } = require('../services/normalize');

const raw = {
  personal: { name: '<script>x</script>', email: 'a@b.co', linkedin: 'https://linkedin.com/in/a/' },
  profile: { title: 'Dev', summary: 'Summary' },
  experience: [{ position: 'Dev', company: 'X', duties: [{ text: 'Achievement' }, { text: '' }] }, { position: '', company: '' }],
  competencies: ['Teamwork'],
};

test('escapes HTML and skips empty entries', () => {
  const html = renderCVHTML(normalizeData(raw), normalizeOptions(null, {}));
  assert.ok(!html.includes('<script>x'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.strictEqual((html.match(/class="cv-entry"/g) || []).length, 1);
  assert.ok(html.includes('linkedin.com/in/a<'));
});

test('uses the chosen language labels and template', () => {
  const html = renderCVHTML(normalizeData(raw), normalizeOptions(null, { lang: 'en', template: 'elegant' }));
  assert.ok(html.includes('Work experience'));
  assert.ok(html.includes('cv cv-elegant'));
});

test('accepts legacy Spanish keys and template ids', () => {
  const { migrateKeys } = require('../services/legacy');
  const body = migrateKeys({ data: { datosPersonales: { nombre: 'Name 1' }, experiencia: [{ cargo: 'Job 1', empresa: 'Company 1' }] }, settings: { plantilla: 'clasico', idioma: 'en' } });
  const html = renderCVHTML(normalizeData(body.data), normalizeOptions(null, body.settings));
  assert.ok(html.includes('cv cv-classic'));
  assert.ok(html.includes('Name 1'));
  assert.ok(html.includes('Job 1'));
});

test('rejects non-hex colors', () => {
  const opts = normalizeOptions({ colors: { primary: 'red;}body{display:none' } }, {});
  assert.strictEqual(opts.colors.primary, '#00838F');
});

test('renders every template', () => {
  const { TEMPLATE_IDS, TEMPLATES } = require('../services/templates');
  for (const id of TEMPLATE_IDS) {
    const html = renderCVHTML(normalizeData(raw), normalizeOptions(null, { template: id }));
    assert.ok(html.includes(`cv cv-${id}`), id);
    assert.strictEqual(html.includes('class="cv-side"'), TEMPLATES[id].layout === 'sidebar', id);
  }
});
