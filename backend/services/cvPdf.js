const { TEMPLATES } = require('./templates');
const fs = require('fs');
const path = require('path');
const { getBrowser } = require('./browser');
const { labelsFor } = require('./labels');
const { displayUrl, formatIdNumber } = require('./normalize');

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
  city: 'geo-alt-fill',
  phone: 'telephone-fill',
  email: 'envelope-fill',
  web: 'globe',
  linkedin: 'linkedin',
  idNumber: 'person-vcard-fill',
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
  const { template, font, lang, colors: c } = opts;
  const L = labelsFor(lang);
  const dp = d.personal;
  const single = TEMPLATES[template].layout === 'single';

  const contacts = [
    dp.city && ['city', dp.city],
    dp.phone && ['phone', dp.phone],
    dp.email && ['email', dp.email],
    dp.linkedin && ['linkedin', displayUrl(dp.linkedin)],
    dp.website && ['web', displayUrl(dp.website)],
    dp.idNumber && ['idNumber', formatIdNumber(dp.idNumber, L.id)],
  ].filter(Boolean);

  const side = [];
  if (!single && contacts.length) {
    side.push(block(L.contact, `<ul class="cv-contact">${contacts.map(([i, t]) => `<li>${icon(i)}<span>${esc(t)}</span></li>`).join('')}</ul>`));
  }
  if (d.competencies.length) {
    side.push(block(L.competencies, `<ul class="cv-tags">${d.competencies.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`));
  }
  if (d.technicalSkills.length) {
    side.push(
      block(
        L.technicalSkills,
        `<ul class="cv-list">${d.technicalSkills
          .map((h) => `<li><strong>${esc(h.tool)}</strong>${h.description ? `<span class="cv-muted"> · ${esc(h.description)}</span>` : ''}</li>`)
          .join('')}</ul>`
      )
    );
  }
  if (d.languages.length) {
    side.push(
      block(
        L.languages,
        `<ul class="cv-list">${d.languages
          .map((i) => `<li><strong>${esc(i.name)}</strong>${i.level ? `<span class="cv-muted"> · ${esc(i.level)}</span>` : ''}</li>`)
          .join('')}</ul>`
      )
    );
  }
  if (d.certifications.length) {
    side.push(
      block(
        L.certifications,
        `<ul class="cv-list">${d.certifications
          .map((x) => `<li><strong>${esc(x.course)}</strong>${x.institution ? `<div class="cv-muted">${esc(x.institution)}</div>` : ''}</li>`)
          .join('')}</ul>`
      )
    );
  }

  const main = [];
  if (d.profile.summary) main.push(block(L.profile, `<p class="cv-summary">${esc(d.profile.summary)}</p>`));
  if (d.experience.length) {
    main.push(
      block(
        L.experience,
        d.experience
          .map(
            (e) => `<article class="cv-entry">
              <div class="cv-entry-head"><h4>${esc(e.position)}${e.company ? `<span class="cv-org"> · ${esc(e.company)}</span>` : ''}</h4>${e.dates ? `<span class="cv-date">${esc(e.dates)}</span>` : ''}</div>
              ${e.city ? `<div class="cv-muted">${esc(e.city)}</div>` : ''}
              ${e.duties.length ? `<ul class="cv-bullets">${e.duties.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
            </article>`
          )
          .join('')
      )
    );
  }
  if (d.education.length) {
    main.push(
      block(
        L.education,
        d.education
          .map((f) => {
            const dates = [f.startYear, f.inProgress ? L.inProgress : f.endYear].filter(Boolean).join(' — ');
            return `<article class="cv-entry"><div class="cv-entry-head"><h4>${esc(f.title)}${f.institution ? `<span class="cv-org"> · ${esc(f.institution)}</span>` : ''}</h4>${dates ? `<span class="cv-date">${esc(dates)}</span>` : ''}</div></article>`;
          })
          .join('')
      )
    );
  }

  const header = `<header class="cv-header">
    <h1 class="cv-name">${esc(dp.name || L.namePlaceholder)}</h1>
    ${d.profile.title ? `<p class="cv-role">${esc(d.profile.title)}</p>` : ''}
    ${single && contacts.length ? `<p class="cv-contact-line">${contacts.map(([, t]) => esc(t)).join('  ·  ')}</p>` : ''}
  </header>`;

  const body = single
    ? `<div class="cv-main">${main.join('')}${side.join('')}</div>`
    : `<aside class="cv-side">${side.join('')}</aside><div class="cv-main">${main.join('')}</div>`;

  const vars = `--cv-primary:${c.primary};--cv-accent:${c.accent};--cv-bg:${c.background};--cv-text:${c.text};--cv-sidebar:${c.sidebar};--cv-light:${c.textLight};font-family:${FONTS[font]}`;

  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(dp.name || 'CV')}</title><style>
    @page { size: A4; margin: 0; }
    html, body { margin: 0; padding: 0; background: #fff; }
    .cv { width: 210mm; min-height: 297mm; }
    ${cvCss()}
  </style></head><body><article class="cv cv-${template}" style="${esc(vars)}">${header}<div class="cv-body">${body}</div></article></body></html>`;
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
