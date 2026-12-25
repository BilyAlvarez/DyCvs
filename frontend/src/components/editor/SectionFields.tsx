import { useState } from 'react';
import type { CVData, PersonalInfo, SectionKey } from '../../types';
import { useLang } from '../../i18n/LanguageContext';
import { LANGUAGE_LEVELS } from '../../data';
import { uid } from '../../utils/ids';
import { isValidEmail, isValidPhone, isValidUrl } from '../../utils/format';
import { maskDocument, maskEmail, maskPhone, maskUrl, maskYear } from '../../utils/masks';
import { yearError } from '../../utils/validation';
import { move, removeAt, updateAt } from '../../utils/list';
import Field from '../ui/Field';
import ListEditor from '../ui/ListEditor';
import Icon from '../ui/Icon';

export type Update = (next: CVData, group?: string) => void;

interface Props {
  section: SectionKey;
  data: CVData;
  update: Update;
}

export default function SectionFields({ section, data, update }: Props) {
  const { t, lang } = useLang();
  const f = t.form;
  const ph = t.ph;

  switch (section) {
    case 'personal': {
      const dp = data.personal;
      const set = (k: keyof PersonalInfo) => (v: string) => update({ ...data, personal: { ...dp, [k]: v } }, `dp.${k}`);
      return (
        <div className="grid-fields">
          <Field label={f.name} value={dp.name} placeholder={ph.name} onChange={set('name')} autoComplete="name" maxLength={80} required wide />
          <Field
            label={f.email}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder={ph.email}
            value={dp.email}
            onChange={set('email')}
            mask={maskEmail}
            validate={(v) => (isValidEmail(v) ? null : f.invalidEmail)}
            required
          />
          <Field
            label={f.phone}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={ph.phone}
            value={dp.phone}
            onChange={set('phone')}
            mask={maskPhone}
            validate={(v) => (isValidPhone(v) ? null : f.invalidPhone)}
            required
          />
          <Field label={f.city} value={dp.city} placeholder={ph.city} onChange={set('city')} autoComplete="address-level2" maxLength={80} />
          <Field label={f.id} value={dp.idNumber} placeholder={ph.id} onChange={set('idNumber')} mask={maskDocument} />
          <Field
            label={f.linkedin}
            type="url"
            inputMode="url"
            value={dp.linkedin ?? ''}
            placeholder={ph.linkedin}
            onChange={set('linkedin')}
            mask={maskUrl}
            validate={(v) => (isValidUrl(v) ? null : f.invalidUrl)}
          />
          <Field
            label={f.website}
            type="url"
            inputMode="url"
            autoComplete="url"
            value={dp.website ?? ''}
            placeholder={ph.website}
            onChange={set('website')}
            mask={maskUrl}
            validate={(v) => (isValidUrl(v) ? null : f.invalidUrl)}
          />
          <Field label={f.address} value={dp.address ?? ''} placeholder={ph.address} onChange={set('address')} autoComplete="street-address" wide />
        </div>
      );
    }

    case 'profile': {
      const p = data.profile;
      const len = p.summary.length;
      return (
        <div className="grid-fields">
          <Field
            label={f.jobTitle}
            value={p.title}
            placeholder={ph.jobTitle}
            onChange={(v) => update({ ...data, profile: { ...p, title: v } }, 'perfil.titulo')}
            autoComplete="organization-title"
            maxLength={80}
            wide
          />
          <Field
            label={f.summary}
            textarea
            rows={5}
            maxLength={900}
            hint={f.summaryHint}
            placeholder={ph.summary}
            value={p.summary}
            onChange={(v) => update({ ...data, profile: { ...p, summary: v } }, 'perfil.resumen')}
            counter={<span className={'counter' + (len > 600 ? ' counter-warn' : '')}>{len}/900</span>}
            wide
          />
        </div>
      );
    }

    case 'experience':
      return (
        <ListEditor
          items={data.experience}
          onChange={(experience) => update({ ...data, experience })}
          create={() => ({ id: uid('exp'), company: '', position: '', city: '', dates: '', duties: [{ id: uid('fn'), text: '' }] })}
          addLabel={f.addExperience}
          title={(e) => [e.position, e.company].filter(Boolean).join(' · ')}
        >
          {(e, set) => (
            <>
              <Field label={f.position} value={e.position} placeholder={ph.position} onChange={(v) => set({ position: v })} required />
              <Field label={f.company} value={e.company} placeholder={ph.company} onChange={(v) => set({ company: v })} required />
              <Field label={f.city} value={e.city} placeholder={ph.workCity} onChange={(v) => set({ city: v })} />
              <Field label={f.dates} value={e.dates} placeholder={f.datesPlaceholder} onChange={(v) => set({ dates: v })} maxLength={40} required />
              <div className="field field-wide">
                <span className="field-label">{f.duties}</span>
                <ul className="duty-list">
                  {e.duties.map((fn, fi) => (
                    <li key={fn.id} className="duty-row">
                      <input
                        className="input"
                        value={fn.text}
                        placeholder={f.dutyPlaceholder}
                        aria-label={`${f.duties} ${fi + 1}`}
                        maxLength={240}
                        onChange={(ev) => set({ duties: updateAt(e.duties, fi, { ...fn, text: ev.target.value }) })}
                        onKeyDown={(ev) => {
                          if (ev.key === 'Enter') {
                            ev.preventDefault();
                            set({ duties: [...e.duties, { id: uid('fn'), text: '' }] });
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={f.moveUp}
                        disabled={fi === 0}
                        onClick={() => set({ duties: move(e.duties, fi, fi - 1) })}
                      >
                        <Icon name="up" size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        aria-label={f.remove}
                        onClick={() => set({ duties: removeAt(e.duties, fi) })}
                      >
                        <Icon name="x" size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" className="btn btn-link" onClick={() => set({ duties: [...e.duties, { id: uid('fn'), text: '' }] })}>
                  <Icon name="plus" size={15} />
                  {f.addFunction}
                </button>
              </div>
            </>
          )}
        </ListEditor>
      );

    case 'education':
      return (
        <ListEditor
          items={data.education}
          onChange={(education) => update({ ...data, education })}
          create={() => ({ id: uid('edu'), institution: '', title: '', startYear: '', endYear: '', inProgress: false })}
          addLabel={f.addEducation}
          title={(e) => [e.title, e.institution].filter(Boolean).join(' · ')}
        >
          {(e, set) => (
            <>
              <Field label={f.degree} value={e.title} placeholder={ph.degree} onChange={(v) => set({ title: v })} required />
              <Field label={f.institution} value={e.institution} placeholder={ph.institution} onChange={(v) => set({ institution: v })} required />
              <Field
                label={f.startYear}
                inputMode="numeric"
                placeholder={ph.year}
                value={e.startYear}
                mask={maskYear}
                onChange={(v) => set({ startYear: v })}
                validate={(v) => yearError('', v, t)}
                required
              />
              {!e.inProgress && (
                <Field
                  label={f.endYear}
                  inputMode="numeric"
                  placeholder={ph.year}
                  value={e.endYear}
                  mask={maskYear}
                  onChange={(v) => set({ endYear: v })}
                  validate={(v) => yearError(e.startYear, v, t)}
                  required
                />
              )}
              <label className="checkbox field-wide">
                <input type="checkbox" checked={e.inProgress} onChange={(ev) => set({ inProgress: ev.target.checked, endYear: ev.target.checked ? '' : e.endYear })} />
                {f.inProgress}
              </label>
            </>
          )}
        </ListEditor>
      );

    case 'competencies':
      return <ChipsEditor values={data.competencies} onChange={(competencies) => update({ ...data, competencies })} />;

    case 'skills':
      return (
        <ListEditor
          items={data.technicalSkills}
          onChange={(technicalSkills) => update({ ...data, technicalSkills })}
          create={() => ({ id: uid('skill'), tool: '', description: '' })}
          addLabel={f.addSkill}
          title={(h) => h.tool}
        >
          {(h, set) => (
            <>
              <Field label={f.tool} value={h.tool} placeholder={ph.tool} onChange={(v) => set({ tool: v })} required />
              <Field label={f.description} value={h.description} placeholder={ph.detail} onChange={(v) => set({ description: v })} />
            </>
          )}
        </ListEditor>
      );

    case 'languages':
      return (
        <ListEditor
          items={data.languages}
          onChange={(languages) => update({ ...data, languages })}
          create={() => ({ id: uid('lang'), name: '', level: '' })}
          addLabel={f.addLanguage}
          title={(i) => i.name}
        >
          {(i, set) => (
            <>
              <Field label={f.language} value={i.name} placeholder={ph.language} onChange={(v) => set({ name: v })} required />
              <Field label={f.level} value={i.level} options={LANGUAGE_LEVELS[lang]} onChange={(v) => set({ level: v })} required />
            </>
          )}
        </ListEditor>
      );

    case 'certifications':
      return (
        <ListEditor
          items={data.certifications}
          onChange={(certifications) => update({ ...data, certifications })}
          create={() => ({ id: uid('cert'), course: '', institution: '' })}
          addLabel={f.addCertification}
          title={(c) => c.course}
        >
          {(c, set) => (
            <>
              <Field label={f.course} value={c.course} placeholder={ph.course} onChange={(v) => set({ course: v })} required />
              <Field label={f.institution} value={c.institution} placeholder={ph.issuer} onChange={(v) => set({ institution: v })} />
            </>
          )}
        </ListEditor>
      );
  }
}

function ChipsEditor({ values, onChange }: { values: string[]; onChange: (v: string[]) => void }) {
  const { t } = useLang();
  const [input, setInput] = useState('');

  const add = () => {
    const nuevos = input
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !values.some((v) => v.toLowerCase() === s.toLowerCase()));
    if (nuevos.length) onChange([...values, ...nuevos]);
    setInput('');
  };

  return (
    <div className="chips-editor">
      <div className="chips-input">
        <input
          className="input"
          value={input}
          placeholder={t.ph.competency}
          aria-label={t.sections.competencies}
          maxLength={60}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            } else if (e.key === 'Backspace' && !input && values.length) {
              onChange(values.slice(0, -1));
            }
          }}
        />
        <button type="button" className="btn btn-secondary" onClick={add} disabled={!input.trim()}>
          <Icon name="plus" size={16} />
          <span>{t.form.add}</span>
        </button>
      </div>
      {values.length > 0 ? (
        <ul className="chips">
          {values.map((c, i) => (
            <li key={c} className="chip">
              <span>{c}</span>
              <button type="button" className="chip-remove" aria-label={`${t.form.remove}: ${c}`} onClick={() => onChange(removeAt(values, i))}>
                <Icon name="x" size={14} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">{t.form.empty}</p>
      )}
    </div>
  );
}
