import type { CSSProperties, ReactNode } from 'react';
import type { CVData, Palette, TemplateId, FontFamily } from '../../types';
import { fontFamily } from '../../data';
import { useLang } from '../../i18n/LanguageContext';
import { displayUrl, formatIdNumber } from '../../utils/format';
import Icon from '../ui/Icon';
import { TEMPLATES } from '../../templates';

interface Props {
  data: CVData;
  palette: Palette;
  template: TemplateId;
  font: FontFamily;
}

const MONO = { primary: '#111111', accent: '#111111', background: '#FFFFFF', text: '#111111', sidebar: '#FFFFFF', textLight: '#111111' };

export default function CVPreview({ data, palette, template, font }: Props) {
  const { t } = useLang();
  const tpl = TEMPLATES[template] ?? TEMPLATES.modern;
  const single = tpl.layout === 'single';
  const c = tpl.mono ? MONO : palette.colors;
  const dp = data.personal;

  const style = {
    '--cv-primary': c.primary,
    '--cv-accent': c.accent,
    '--cv-bg': c.background,
    '--cv-text': c.text,
    '--cv-sidebar': c.sidebar,
    '--cv-light': c.textLight,
    fontFamily: fontFamily(font),
  } as CSSProperties;

  const contacts = [
    dp.city && { icon: 'city', text: dp.city },
    dp.phone && { icon: 'phone', text: dp.phone },
    dp.email && { icon: 'email', text: dp.email },
    dp.linkedin && { icon: 'linkedin', text: displayUrl(dp.linkedin) },
    dp.website && { icon: 'web', text: displayUrl(dp.website) },
    dp.idNumber && { icon: 'idNumber', text: formatIdNumber(dp.idNumber, `${t.cv.id} `) },
  ].filter(Boolean) as { icon: string; text: string }[];

  const experience = data.experience.filter((e) => e.position || e.company);
  const education = data.education.filter((f) => f.title || f.institution);
  const skills = data.technicalSkills.filter((h) => h.tool);
  const languages = data.languages.filter((i) => i.name);
  const certifications = data.certifications.filter((x) => x.course);

  const block = (title: string, body: ReactNode, key: string) => (
    <section className="cv-block" key={key}>
      <h3 className="cv-block-title">{title}</h3>
      {body}
    </section>
  );

  const contactBlock =
    contacts.length > 0 &&
    block(
      t.cv.contact,
      <ul className="cv-contact">
        {contacts.map((it) => (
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
    data.competencies.length > 0 &&
      block(
        t.cv.competencies,
        <ul className="cv-tags">
          {data.competencies.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>,
        'comp'
      ),
    skills.length > 0 &&
      block(
        t.cv.technicalSkills,
        <ul className="cv-list">
          {skills.map((h) => (
            <li key={h.id}>
              <strong>{h.tool}</strong>
              {h.description && <span className="cv-muted"> · {h.description}</span>}
            </li>
          ))}
        </ul>,
        'skill'
      ),
    languages.length > 0 &&
      block(
        t.cv.languages,
        <ul className="cv-list">
          {languages.map((i) => (
            <li key={i.id}>
              <strong>{i.name}</strong>
              {i.level && <span className="cv-muted"> · {i.level}</span>}
            </li>
          ))}
        </ul>,
        'lang'
      ),
    certifications.length > 0 &&
      block(
        t.cv.certifications,
        <ul className="cv-list">
          {certifications.map((x) => (
            <li key={x.id}>
              <strong>{x.course}</strong>
              {x.institution && <div className="cv-muted">{x.institution}</div>}
            </li>
          ))}
        </ul>,
        'cert'
      ),
  ].filter(Boolean);

  const main = [
    data.profile.summary && block(t.cv.profile, <p className="cv-summary">{data.profile.summary}</p>, 'profile'),
    experience.length > 0 &&
      block(
        t.cv.experience,
        experience.map((e) => (
          <article key={e.id} className="cv-entry">
            <div className="cv-entry-head">
              <h4>
                {e.position}
                {e.company && <span className="cv-org"> · {e.company}</span>}
              </h4>
              {e.dates && <span className="cv-date">{e.dates}</span>}
            </div>
            {e.city && <div className="cv-muted">{e.city}</div>}
            {e.duties.some((f) => f.text.trim()) && (
              <ul className="cv-bullets">
                {e.duties.filter((f) => f.text.trim()).map((f) => (
                  <li key={f.id}>{f.text}</li>
                ))}
              </ul>
            )}
          </article>
        )),
        'exp'
      ),
    education.length > 0 &&
      block(
        t.cv.education,
        education.map((f) => {
          const dates = [f.startYear, f.inProgress ? t.cv.inProgress : f.endYear].filter(Boolean).join(' — ');
          return (
            <article key={f.id} className="cv-entry">
              <div className="cv-entry-head">
                <h4>
                  {f.title}
                  {f.institution && <span className="cv-org"> · {f.institution}</span>}
                </h4>
                {dates && <span className="cv-date">{dates}</span>}
              </div>
            </article>
          );
        }),
        'edu'
      ),
  ].filter(Boolean);

  const header = (
    <header className="cv-header">
      <h1 className="cv-name">{dp.name || t.cv.namePlaceholder}</h1>
      {data.profile.title && <p className="cv-role">{data.profile.title}</p>}
      {single && contacts.length > 0 && (
        <p className="cv-contact-line">{contacts.map((c) => c.text).join('  ·  ')}</p>
      )}
    </header>
  );

  return (
    <article className={`cv cv-${template}`} style={style}>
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
