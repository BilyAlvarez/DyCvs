const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../src/app');

test('GET /health responde ok', async () => {
  const res = await request(app).get('/health');
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.body, { status: 'ok' });
});

test('ruta desconocida da 404 en JSON', async () => {
  const res = await request(app).post('/health').send({ foo: 'bar' });
  assert.strictEqual(res.status, 404);
  assert.ok(res.body.error);
});

test('JSON mal formado da 400', async () => {
  const res = await request(app).post('/generate/word').set('Content-Type', 'application/json').send('{malo');
  assert.strictEqual(res.status, 400);
});

test('POST /generate/word devuelve docx con nombre de archivo', async () => {
  const res = await request(app)
    .post('/generate/word')
    .send({ data: { datosPersonales: { nombre: 'Ana Núñez' }, perfil: {} }, settings: { idioma: 'en' } });
  assert.strictEqual(res.status, 200);
  assert.match(res.headers['content-type'], /wordprocessingml/);
  assert.match(res.headers['content-disposition'], /CV-ana-nunez\.docx/);
});

test('POST /generate/pdf con datos inválidos da 400', async () => {
  const res = await request(app).post('/generate/pdf').send({ data: { foo: 'bar' } });
  assert.strictEqual(res.status, 400);
});

test('POST /generate/word con datos inválidos da 400', async () => {
  const res = await request(app).post('/generate/word').send({});
  assert.strictEqual(res.status, 400);
});
