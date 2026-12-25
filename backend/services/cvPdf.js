const { TEMPLATES } = require('./templates');
const fs = require('fs');
const path = require('path');
const { getBrowser } = require('./browser');
const { labelsFor } = require('./labels');
const { displayUrl, formatCedula } = require('./normalize');

const CSS_PATH = process.env.CV_CSS_PATH || path.resolve(__dirname, '../../frontend/src/styles/cv.css');

let cssCache = null;
function cvCss() {
  if (cssCache === null) cssCache = fs.readFileSync(CSS_PATH, 'utf8');
  return cssCache;
}

const FONTS = {
  sans: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "'Courier New', monospace",
};

const ICON_FILES = {
  ciudad: 'geo-alt-fill',
  telefono: 'telephone-fill',
  correo: 'envelope-fill',
  web: 'globe',
  linkedin: 'linkedin',
  cedula: 'person-vcard-fill',
};

const ICONS = Object.fromEntries(
  Object.entries(ICON_FILES).map(([key, file]) => {
    const svg = fs.readFileSync(require.resolve(`bootstrap-icons/icons/${file}.svg`), 'utf8');
    return [key, svg.replace(/width="16"/, 'width="12"').replace(/height="16"/, 'height="12"').replace(/class="[^"]*"/, 'aria-hidden="true"')];
  })
);

function esc(s = '') {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const icon = (name) => ICONS[name];

const block = (title, body) => `<section class="cv-block"><h3 class="cv-block-title">${esc(title)}</h3>${body}</section>`;

function renderCVHTML(d, opts) {
  const { plantilla, tipografia, idioma, colors: c } = opts;
  const L = labelsFor(idioma);
  const dp = d.datosPersonales;
  const single = TEMPLATES[plantilla].layout === 'single';

  const contacto = [
    dp.ciudad && ['ciudad', dp.ciudad],
    dp.telefono && ['telefono', dp.telefono],
    dp.correo && ['correo', dp.correo],
    dp.linkedin && ['linkedin', displayUrl(dp.linkedin)],
    dp.sitioWeb && ['web', displayUrl(dp.sitioWeb)],
    dp.cedula && ['cedula', formatCedula(dp.cedula, L.id)],
  ].filter(Boolean);

  const side = [];
  if (!single && contacto.length) {
    side.push(block(L.contact, `<ul class="cv-contact">${contacto.map(([i, t]) => `<li>${icon(i)}<span>${esc(t)}</span></li>`).join('')}</ul>`));
  }
  if (d.competencias.length) {
    side.push(block(L.competencies, `<ul class="cv-tags">${d.competencias.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`));
  }
  if (d.habilidadesTecnicas.length) {
    side.push(
      block(
        L.technicalSkills,
        `<ul class="cv-list">${d.habilidadesTecnicas
          .map((h) => `<li><strong>${esc(h.herramienta)}</strong>${h.descripcion ? `<span class="cv-muted"> · ${esc(h.descripcion)}</span>` : ''}</li>`)
          .join('')}</ul>`
      )
    );
  }
  if (d.idiomas.length) {
    side.push(
      block(
        L.languages,
        `<ul class="cv-list">${d.idiomas
          .map((i) => `<li><strong>${esc(i.nombre)}</strong>${i.nivel ? `<span class="cv-muted"> · ${esc(i.nivel)}</span>` : ''}</li>`)
          .join('')}</ul>`
      )
    );
  }
  if (d.certificaciones.length) {
    side.push(
      block(
        L.certifications,
        `<ul class="cv-list">${d.certificaciones
          .map((x) => `<li><strong>${esc(x.curso)}</strong>${x.institucion ? `<div class="cv-muted">${esc(x.institucion)}</div>` : ''}</li>`)
          .join('')}</ul>`
      )
    );
  }

  const main = [];
  if (d.perfil.resumen) main.push(block(L.profile, `<p class="cv-summary">${esc(d.perfil.resumen)}</p>`));
  if (d.experiencia.length) {
    main.push(
      block(
        L.experience,
        d.experiencia
          .map(
            (e) => `<article class="cv-entry">
              <div class="cv-entry-head"><h4>${esc(e.cargo)}${e.empresa ? `<span class="cv-org"> · ${esc(e.empresa)}</span>` : ''}</h4>${e.fechas ? `<span class="cv-date">${esc(e.fechas)}</span>` : ''}</div>
              ${e.ciudad ? `<div class="cv-muted">${esc(e.ciudad)}</div>` : ''}
              ${e.funciones.length ? `<ul class="cv-bullets">${e.funciones.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
            </article>`
          )
          .join('')
      )
    );
  }
  if (d.formacion.length) {
    main.push(
      block(
        L.education,
        d.formacion
          .map((f) => {
            const fechas = [f.anioInicio, f.enCurso ? L.inProgress : f.anioFin].filter(Boolean).join(' — ');
            return `<article class="cv-entry"><div class="cv-entry-head"><h4>${esc(f.titulo)}${f.institucion ? `<span class="cv-org"> · ${esc(f.institucion)}</span>` : ''}</h4>${fechas ? `<span class="cv-date">${esc(fechas)}</span>` : ''}</div></article>`;
          })
          .join('')
      )
    );
  }

  const header = `<header class="cv-header">
    <h1 class="cv-name">${esc(dp.nombre || L.namePlaceholder)}</h1>
    ${d.perfil.titulo ? `<p class="cv-role">${esc(d.perfil.titulo)}</p>` : ''}
    ${single && contacto.length ? `<p class="cv-contact-line">${contacto.map(([, t]) => esc(t)).join('  ·  ')}</p>` : ''}
  </header>`;

  const body = single
    ? `<div class="cv-main">${main.join('')}${side.join('')}</div>`
    : `<aside class="cv-side">${side.join('')}</aside><div class="cv-main">${main.join('')}</div>`;

  const vars = `--cv-primary:${c.primary};--cv-accent:${c.accent};--cv-bg:${c.background};--cv-text:${c.text};--cv-sidebar:${c.sidebar};--cv-light:${c.textLight};font-family:${FONTS[tipografia]}`;

  return `<!doctype html><html lang="${idioma}"><head><meta charset="utf-8"><title>${esc(dp.nombre || 'CV')}</title><style>
    @page { size: A4; margin: 0; }
    html, body { margin: 0; padding: 0; background: #fff; }
    .cv { width: 210mm; min-height: 297mm; }
    ${cvCss()}
  </style></head><body><article class="cv cv-${plantilla}" style="${esc(vars)}">${header}<div class="cv-body">${body}</div></article></body></html>`;
}

async function generatePdf(data, opts) {
  const html = renderCVHTML(data, opts);
  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setJavaScriptEnabled(false);
    await page.setRequestInterception(true);
    page.on('request', (req) => (req.url().startsWith('data:') ? req.continue() : req.abort()));
    await page.setContent(html, { waitUntil: 'load' });
    const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
    return Buffer.from(pdf);
  } finally {
    await page.close().catch(() => undefined);
  }
}

module.exports = { generatePdf, renderCVHTML };
