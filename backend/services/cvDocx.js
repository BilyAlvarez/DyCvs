const {
  AlignmentType,
  BorderStyle,
  Document,
  LevelFormat,
  Packer,
  Paragraph,
  TabStopType,
  TextRun,
} = require('docx');
const { labelsFor } = require('./labels');
const { displayUrl, formatIdNumber } = require('./normalize');

const PAGE_W = 11906;
const MARGIN = 1000;
const CONTENT_W = PAGE_W - MARGIN * 2;

const FONTS = { sans: 'Calibri', serif: 'Georgia', mono: 'Courier New' };

const hex = (c) => c.replace('#', '').toUpperCase();

function dataToDocx(d, opts) {
  const { font, lang, colors, template } = opts;
  const L = labelsFor(lang);
  const dp = d.personal;
  const primary = hex(colors.primary);
  const accent = hex(colors.accent);
  const center = template === 'classic';

  const heading = (text) =>
    new Paragraph({
      spacing: { before: 280, after: 100 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: center ? '111111' : accent, space: 2 } },
      children: [new TextRun({ text: text.toUpperCase(), bold: true, color: primary, size: 22, characterSpacing: 30 })],
    });

  const entryHead = (title, org, dates) =>
    new Paragraph({
      spacing: { before: 140, after: 20 },
      tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_W }],
      keepNext: true,
      children: [
        new TextRun({ text: title, bold: true }),
        ...(org ? [new TextRun({ text: ` · ${org}`, color: '555555' })] : []),
        ...(dates ? [new TextRun({ text: `\t${dates}`, color: '666666', size: 19 })] : []),
      ],
    });

  const bullet = (text) => new Paragraph({ numbering: { reference: 'bullets', level: 0 }, spacing: { after: 40 }, children: [new TextRun(text)] });

  const contacts = [
    dp.city,
    dp.phone,
    dp.email,
    dp.linkedin && displayUrl(dp.linkedin),
    dp.website && displayUrl(dp.website),
    dp.idNumber && formatIdNumber(dp.idNumber, L.id),
  ].filter(Boolean);

  const children = [
    new Paragraph({
      alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { after: 40 },
      children: [new TextRun({ text: dp.name || L.namePlaceholder, bold: true, size: 48, color: primary })],
    }),
  ];

  if (d.profile.title) {
    children.push(
      new Paragraph({
        alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: 60 },
        children: [new TextRun({ text: d.profile.title, size: 26, italics: center, color: '333333' })],
      })
    );
  }

  if (contacts.length) {
    children.push(
      new Paragraph({
        alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: 120 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: center ? '111111' : primary, space: 6 } },
        children: [new TextRun({ text: contacts.join('  ·  '), size: 19, color: '444444' })],
      })
    );
  }

  if (d.profile.summary) {
    children.push(heading(L.profile));
    d.profile.summary
      .split(/\n+/)
      .filter(Boolean)
      .forEach((p) => children.push(new Paragraph({ spacing: { after: 80 }, children: [new TextRun(p)] })));
  }

  if (d.experience.length) {
    children.push(heading(L.experience));
    for (const e of d.experience) {
      children.push(entryHead(e.position, e.company, e.dates));
      if (e.city) children.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: e.city, italics: true, size: 19, color: '666666' })] }));
      e.duties.forEach((f) => children.push(bullet(f)));
    }
  }

  if (d.education.length) {
    children.push(heading(L.education));
    for (const f of d.education) {
      const dates = [f.startYear, f.inProgress ? L.inProgress : f.endYear].filter(Boolean).join(' — ');
      children.push(entryHead(f.title, f.institution, dates));
    }
  }

  if (d.competencies.length) {
    children.push(heading(L.competencies));
    children.push(new Paragraph({ children: [new TextRun(d.competencies.join('  ·  '))] }));
  }

  if (d.technicalSkills.length) {
    children.push(heading(L.technicalSkills));
    d.technicalSkills.forEach((h) =>
      children.push(
        new Paragraph({
          numbering: { reference: 'bullets', level: 0 },
          spacing: { after: 40 },
          children: [new TextRun({ text: h.tool, bold: true }), ...(h.description ? [new TextRun({ text: ` · ${h.description}`, color: '555555' })] : [])],
        })
      )
    );
  }

  if (d.languages.length) {
    children.push(heading(L.languages));
    d.languages.forEach((i) =>
      children.push(
        new Paragraph({
          numbering: { reference: 'bullets', level: 0 },
          spacing: { after: 40 },
          children: [new TextRun({ text: i.name, bold: true }), ...(i.level ? [new TextRun({ text: ` · ${i.level}`, color: '555555' })] : [])],
        })
      )
    );
  }

  if (d.certifications.length) {
    children.push(heading(L.certifications));
    d.certifications.forEach((c) =>
      children.push(
        new Paragraph({
          numbering: { reference: 'bullets', level: 0 },
          spacing: { after: 40 },
          children: [new TextRun({ text: c.course, bold: true }), ...(c.institution ? [new TextRun({ text: ` · ${c.institution}`, color: '555555' })] : [])],
        })
      )
    );
  }

  return new Document({
    creator: dp.name || 'DyCvs',
    title: dp.name ? `CV ${dp.name}` : 'CV',
    styles: { default: { document: { run: { font: FONTS[font], size: 21, color: '222222' } } } },
    numbering: {
      config: [
        {
          reference: 'bullets',
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: '•',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 360, hanging: 240 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: { top: 900, bottom: 900, left: MARGIN, right: MARGIN } } },
        children,
      },
    ],
  });
}

function generateDocx(data, opts) {
  return Packer.toBuffer(dataToDocx(data, opts));
}

module.exports = { generateDocx, dataToDocx };
