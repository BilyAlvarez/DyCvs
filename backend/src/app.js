const express = require('express');
const cors = require('cors');
const { generatePdf } = require('../services/cvPdf');
const { generateDocx } = require('../services/cvDocx');
const { isValidData, normalizeData, normalizeOptions, fileName } = require('../services/normalize');
const { migrateKeys } = require('../services/legacy');

const app = express();

app.disable('x-powered-by');

const origins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
app.use(cors(origins.length ? { origin: origins } : undefined));
app.use(express.json({ limit: '1mb' }));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

function parse(req, res) {
  const { data, palette, settings } = migrateKeys(req.body || {});
  if (!isValidData(data)) {
    res.status(400).json({ error: 'Invalid CV data' });
    return null;
  }
  const clean = normalizeData(data);
  return { data: clean, opts: normalizeOptions(palette, settings) };
}

const attachment = (res, type, name) => {
  res.setHeader('Content-Type', type);
  res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
  res.setHeader('Cache-Control', 'no-store');
};

app.post('/generate/pdf', async (req, res) => {
  const input = parse(req, res);
  if (!input) return;
  try {
    const pdf = await generatePdf(input.data, input.opts);
    attachment(res, 'application/pdf', fileName(input.data, 'pdf'));
    return res.send(pdf);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Could not generate the PDF' });
  }
});

app.post('/generate/word', async (req, res) => {
  const input = parse(req, res);
  if (!input) return;
  try {
    const docx = await generateDocx(input.data, input.opts);
    attachment(res, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', fileName(input.data, 'docx'));
    return res.send(docx);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Could not generate the Word document' });
  }
});

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.type === 'entity.too.large' ? 413 : err.type === 'entity.parse.failed' ? 400 : 500;
  return res.status(status).json({ error: status === 500 ? 'Internal error' : 'Invalid request' });
});

module.exports = app;
