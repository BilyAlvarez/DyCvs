import type { CSSProperties, ReactNode } from 'react';
import type { CVData, Paleta, PlantillaId, Tipografia } from '../../types';
import { fontFamily } from '../../data';
import { useLang } from '../../i18n/LanguageContext';
import { displayUrl, formatCedula } from '../../utils/format';
import Icon from '../ui/Icon';
import { TEMPLATES } from '../../templates';

interface Props {
  data: CVData;
  paleta: Paleta;
  plantilla: PlantillaId;
  tipografia: Tipografia;
}

const MONO = { primary: '#111111', accent: '#111111', background: '#FFFFFF', text: '#111111', sidebar: '#FFFFFF', textLight: '#111111' };

export default function CVPreview({ data, paleta, plantilla, tipografia }: Props) {
  const { t } = useLang();
  const tpl = TEMPLATES[plantilla] ?? TEMPLATES.moderno;
  const single = tpl.layout === 'single';
  const c = tpl.mono ? MONO : paleta.colors;
  const dp = data.datosPersonales;

  const style = {
    '--cv-primary': c.primary,
    '--cv-accent': c.accent,
    '--cv-bg': c.background,
    '--cv-text': c.text,
    '--cv-sidebar': c.sidebar,
    '--cv-light': c.textLight,
    fontFamily: fontFamily(tipografia),
  } as CSSProperties;

  const contacto = [
    dp.ciudad && { icon: 'ciudad', text: dp.ciudad },
    dp.telefono && { icon: 'telefono', text: dp.telefono },
    dp.correo && { icon: 'correo', text: dp.correo },
    dp.linkedin && { icon: 'linkedin', text: displayUrl(dp.linkedin) },
    dp.sitioWeb && { icon: 'web', text: displayUrl(dp.sitioWeb) },
    dp.cedula && { icon: 'cedula', text: formatCedula(dp.cedula, `${t.cv.id} `) },
  ].filter(Boolean) as { icon: string; text: string }[];

  const experiencia = data.experiencia.filter((e) => e.cargo || e.empresa);
  const formacion = data.formacion.filter((f) => f.titulo || f.institucion);
  const habilidades = data.habilidadesTecnicas.filter((h) => h.herramienta);
  const idiomas = data.idiomas.filter((i) => i.nombre);
  const certificaciones = data.certificaciones.filter((x) => x.curso);

  const block = (title: string, body: ReactNode, key: string) => (
    <section className="cv-block" key={key}>
      <h3 className="cv-block-title">{title}</h3>
      {body}
    </section>
  );

  const contactBlock =
    contacto.length > 0 &&
    block(
      t.cv.contact,
      <ul className="cv-contact">
        {contacto.map((it) => (
          <li key={it.icon}>
            <Icon name={it.icon} size={12} />
            <span>{it.text}</span>
          </li>
        ))}
      </ul>,
      'contact'
    );

  const side = [
    !single && contactBlock,
    data.competencias.length > 0 &&
      block(
        t.cv.competencies,
        <ul className="cv-tags">
          {data.competencias.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>,
        'comp'
      ),
    habilidades.length > 0 &&
      block(
        t.cv.technicalSkills,
        <ul className="cv-list">
          {habilidades.map((h) => (
            <li key={h.id}>
              <strong>{h.herramienta}</strong>
              {h.descripcion && <span className="cv-muted"> · {h.descripcion}</span>}
            </li>
          ))}
        </ul>,
        'hab'
      ),
    idiomas.length > 0 &&
      block(
        t.cv.languages,
        <ul className="cv-list">
          {idiomas.map((i) => (
            <li key={i.id}>
              <strong>{i.nombre}</strong>
              {i.nivel && <span className="cv-muted"> · {i.nivel}</span>}
            </li>
          ))}
        </ul>,
        'idi'
      ),
    certificaciones.length > 0 &&
      block(
        t.cv.certifications,
        <ul className="cv-list">
          {certificaciones.map((x) => (
            <li key={x.id}>
              <strong>{x.curso}</strong>
              {x.institucion && <div className="cv-muted">{x.institucion}</div>}
            </li>
          ))}
        </ul>,
        'cer'
      ),
  ].filter(Boolean);

  const main = [
    data.perfil.resumen && block(t.cv.profile, <p className="cv-summary">{data.perfil.resumen}</p>, 'perfil'),
    experiencia.length > 0 &&
      block(
        t.cv.experience,
        experiencia.map((e) => (
          <article key={e.id} className="cv-entry">
            <div className="cv-entry-head">
              <h4>
                {e.cargo}
                {e.empresa && <span className="cv-org"> · {e.empresa}</span>}
              </h4>
              {e.fechas && <span className="cv-date">{e.fechas}</span>}
            </div>
            {e.ciudad && <div className="cv-muted">{e.ciudad}</div>}
            {e.funciones.some((f) => f.texto.trim()) && (
              <ul className="cv-bullets">
                {e.funciones.filter((f) => f.texto.trim()).map((f) => (
                  <li key={f.id}>{f.texto}</li>
                ))}
              </ul>
            )}
          </article>
        )),
        'exp'
      ),
    formacion.length > 0 &&
      block(
        t.cv.education,
        formacion.map((f) => {
          const fechas = [f.anioInicio, f.enCurso ? t.cv.inProgress : f.anioFin].filter(Boolean).join(' — ');
          return (
            <article key={f.id} className="cv-entry">
              <div className="cv-entry-head">
                <h4>
                  {f.titulo}
                  {f.institucion && <span className="cv-org"> · {f.institucion}</span>}
                </h4>
                {fechas && <span className="cv-date">{fechas}</span>}
              </div>
            </article>
          );
        }),
        'edu'
      ),
  ].filter(Boolean);

  const header = (
    <header className="cv-header">
      <h1 className="cv-name">{dp.nombre || t.cv.namePlaceholder}</h1>
      {data.perfil.titulo && <p className="cv-role">{data.perfil.titulo}</p>}
      {single && contacto.length > 0 && (
        <p className="cv-contact-line">{contacto.map((c) => c.text).join('  ·  ')}</p>
      )}
    </header>
  );

  return (
    <article className={`cv cv-${plantilla}`} style={style}>
      {header}
      <div className="cv-body">
        {single ? (
          <div className="cv-main">{[...main, ...side]}</div>
        ) : (
          <>
            <aside className="cv-side">{side}</aside>
            <div className="cv-main">{main}</div>
          </>
        )}
      </div>
    </article>
  );
}
