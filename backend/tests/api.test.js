const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../src/app');

test('GET /health responds ok', async () => {
  const res = await request(app).get('/health');
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.body, { status: 'ok' });
});

test('unknown route returns 404 as JSON', async () => {
  const res = await request(app).post('/health').send({ foo: 'bar' });
  assert.strictEqual(res.status, 404);
  assert.ok(res.body.error);
});

test('malformed JSON returns 400', async () => {
  const res = await request(app).post('/generate/word').set('Content-Type', 'application/json').send('{malo');
  assert.strictEqual(res.status, 400);
});

test('POST /generate/word returns a docx with a file name', async () => {
  const res = await request(app)
    .post('/generate/word')
    .send({ data: { personal: { name: 'Bily Álvarez' }, profile: {} }, settings: { lang: 'en' } });
  assert.strictEqual(res.status, 200);
  assert.match(res.headers['content-type'], /wordprocessingml/);
  assert.match(res.headers['content-disposition'], /CV-bily-alvarez\.docx/);
});

test('POST /generate/pdf with invalid data returns 400', async () => {
  const res = await request(app).post('/generate/pdf').send({ data: { foo: 'bar' } });
  assert.strictEqual(res.status, 400);
});

test('POST /generate/word with invalid data returns 400', async () => {
  const res = await request(app).post('/generate/word').send({});
  assert.strictEqual(res.status, 400);
});
