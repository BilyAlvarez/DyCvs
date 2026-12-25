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
const { displayUrl, formatCedula } = require('./normalize');

const PAGE_W = 11906;
const MARGIN = 1000;
const CONTENT_W = PAGE_W - MARGIN * 2;

const FONTS = { sans: 'Calibri', serif: 'Georgia', mono: 'Courier New' };

const hex = (c) => c.replace('#', '').toUpperCase();

function dataToDocx(d, opts) {
  const { tipografia, idioma, colors, plantilla } = opts;
  const L = labelsFor(idioma);
  const dp = d.datosPersonales;
  const primary = hex(colors.primary);
  const accent = hex(colors.accent);
  const center = plantilla === 'clasico';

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

  const contacto = [
    dp.ciudad,
    dp.telefono,
    dp.correo,
    dp.linkedin && displayUrl(dp.linkedin),
    dp.sitioWeb && displayUrl(dp.sitioWeb),
    dp.cedula && formatCedula(dp.cedula, L.id),
  ].filter(Boolean);

  const children = [
    new Paragraph({
      alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { after: 40 },
      children: [new TextRun({ text: dp.nombre || L.namePlaceholder, bold: true, size: 48, color: primary })],
    }),
  ];

  if (d.perfil.titulo) {
    children.push(
      new Paragraph({
        alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: 60 },
        children: [new TextRun({ text: d.perfil.titulo, size: 26, italics: center, color: '333333' })],
      })
    );
  }

  if (contacto.length) {
    children.push(
      new Paragraph({
        alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: 120 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: center ? '111111' : primary, space: 6 } },
        children: [new TextRun({ text: contacto.join('  ·  '), size: 19, color: '444444' })],
      })
    );
  }

  if (d.perfil.resumen) {
    children.push(heading(L.profile));
    d.perfil.resumen
      .split(/\n+/)
      .filter(Boolean)
      .forEach((p) => children.push(new Paragraph({ spacing: { after: 80 }, children: [new TextRun(p)] })));
  }

  if (d.experiencia.length) {
    children.push(heading(L.experience));
    for (const e of d.experiencia) {
      children.push(entryHead(e.cargo, e.empresa, e.fechas));
      if (e.ciudad) children.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: e.ciudad, italics: true, size: 19, color: '666666' })] }));
      e.funciones.forEach((f) => children.push(bullet(f)));
    }
  }

  if (d.formacion.length) {
    children.push(heading(L.education));
    for (const f of d.formacion) {
      const fechas = [f.anioInicio, f.enCurso ? L.inProgress : f.anioFin].filter(Boolean).join(' — ');
      children.push(entryHead(f.titulo, f.institucion, fechas));
    }
  }

  if (d.competencias.length) {
    children.push(heading(L.competencies));
    children.push(new Paragraph({ children: [new TextRun(d.competencias.join('  ·  '))] }));
  }

  if (d.habilidadesTecnicas.length) {
    children.push(heading(L.technicalSkills));
    d.habilidadesTecnicas.forEach((h) =>
      children.push(
        new Paragraph({
          numbering: { reference: 'bullets', level: 0 },
          spacing: { after: 40 },
          children: [new TextRun({ text: h.herramienta, bold: true }), ...(h.descripcion ? [new TextRun({ text: ` · ${h.descripcion}`, color: '555555' })] : [])],
        })
      )
    );
  }

  if (d.idiomas.length) {
    children.push(heading(L.languages));
    d.idiomas.forEach((i) =>
      children.push(
        new Paragraph({
          numbering: { reference: 'bullets', level: 0 },
          spacing: { after: 40 },
          children: [new TextRun({ text: i.nombre, bold: true }), ...(i.nivel ? [new TextRun({ text: ` · ${i.nivel}`, color: '555555' })] : [])],
        })
      )
    );
  }

  if (d.certificaciones.length) {
    children.push(heading(L.certifications));
    d.certificaciones.forEach((c) =>
      children.push(
        new Paragraph({
          numbering: { reference: 'bullets', level: 0 },
          spacing: { after: 40 },
          children: [new TextRun({ text: c.curso, bold: true }), ...(c.institucion ? [new TextRun({ text: ` · ${c.institucion}`, color: '555555' })] : [])],
        })
      )
    );
  }

  return new Document({
    creator: dp.nombre || 'DyCvs',
    title: dp.nombre ? `CV ${dp.nombre}` : 'CV',
    styles: { default: { document: { run: { font: FONTS[tipografia], size: 21, color: '222222' } } } },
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
