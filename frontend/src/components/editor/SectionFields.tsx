import { useState } from 'react';
import type { CVData, DatosPersonales, SectionKey } from '../../types';
import { useLang } from '../../i18n/LanguageContext';
import { NIVELES_IDIOMA } from '../../data';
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
  const { t, idioma } = useLang();
  const f = t.form;
  const ph = t.ph;

  switch (section) {
    case 'personal': {
      const dp = data.datosPersonales;
      const set = (k: keyof DatosPersonales) => (v: string) => update({ ...data, datosPersonales: { ...dp, [k]: v } }, `dp.${k}`);
      return (
        <div className="grid-fields">
          <Field label={f.name} value={dp.nombre} placeholder={ph.name} onChange={set('nombre')} autoComplete="name" maxLength={80} required wide />
          <Field
            label={f.email}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder={ph.email}
            value={dp.correo}
            onChange={set('correo')}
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
            value={dp.telefono}
            onChange={set('telefono')}
            mask={maskPhone}
            validate={(v) => (isValidPhone(v) ? null : f.invalidPhone)}
            required
          />
          <Field label={f.city} value={dp.ciudad} placeholder={ph.city} onChange={set('ciudad')} autoComplete="address-level2" maxLength={80} />
          <Field label={f.id} value={dp.cedula} placeholder={ph.id} onChange={set('cedula')} mask={maskDocument} />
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
            value={dp.sitioWeb ?? ''}
            placeholder={ph.website}
            onChange={set('sitioWeb')}
            mask={maskUrl}
            validate={(v) => (isValidUrl(v) ? null : f.invalidUrl)}
          />
          <Field label={f.address} value={dp.direccion ?? ''} placeholder={ph.address} onChange={set('direccion')} autoComplete="street-address" wide />
        </div>
      );
    }

    case 'perfil': {
      const p = data.perfil;
      const len = p.resumen.length;
      return (
        <div className="grid-fields">
          <Field
            label={f.jobTitle}
            value={p.titulo}
            placeholder={ph.jobTitle}
            onChange={(v) => update({ ...data, perfil: { ...p, titulo: v } }, 'perfil.titulo')}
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
            value={p.resumen}
            onChange={(v) => update({ ...data, perfil: { ...p, resumen: v } }, 'perfil.resumen')}
            counter={<span className={'counter' + (len > 600 ? ' counter-warn' : '')}>{len}/900</span>}
            wide
          />
        </div>
      );
    }

    case 'experiencia':
      return (
        <ListEditor
          items={data.experiencia}
          onChange={(experiencia) => update({ ...data, experiencia })}
          create={() => ({ id: uid('exp'), empresa: '', cargo: '', ciudad: '', fechas: '', funciones: [{ id: uid('fn'), texto: '' }] })}
          addLabel={f.addExperience}
          title={(e) => [e.cargo, e.empresa].filter(Boolean).join(' · ')}
        >
          {(e, set) => (
            <>
              <Field label={f.position} value={e.cargo} placeholder={ph.position} onChange={(v) => set({ cargo: v })} required />
              <Field label={f.company} value={e.empresa} placeholder={ph.company} onChange={(v) => set({ empresa: v })} required />
              <Field label={f.city} value={e.ciudad} placeholder={ph.workCity} onChange={(v) => set({ ciudad: v })} />
              <Field label={f.dates} value={e.fechas} placeholder={f.datesPlaceholder} onChange={(v) => set({ fechas: v })} maxLength={40} required />
              <div className="field field-wide">
                <span className="field-label">{f.duties}</span>
                <ul className="duty-list">
                  {e.funciones.map((fn, fi) => (
                    <li key={fn.id} className="duty-row">
                      <input
                        className="input"
                        value={fn.texto}
                        placeholder={f.dutyPlaceholder}
                        aria-label={`${f.duties} ${fi + 1}`}
                        maxLength={240}
                        onChange={(ev) => set({ funciones: updateAt(e.funciones, fi, { ...fn, texto: ev.target.value }) })}
                        onKeyDown={(ev) => {
                          if (ev.key === 'Enter') {
                            ev.preventDefault();
                            set({ funciones: [...e.funciones, { id: uid('fn'), texto: '' }] });
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={f.moveUp}
                        disabled={fi === 0}
                        onClick={() => set({ funciones: move(e.funciones, fi, fi - 1) })}
                      >
                        <Icon name="up" size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        aria-label={f.remove}
                        onClick={() => set({ funciones: removeAt(e.funciones, fi) })}
                      >
                        <Icon name="x" size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" className="btn btn-link" onClick={() => set({ funciones: [...e.funciones, { id: uid('fn'), texto: '' }] })}>
                  <Icon name="plus" size={15} />
                  {f.addFunction}
                </button>
              </div>
            </>
          )}
        </ListEditor>
      );

    case 'formacion':
      return (
        <ListEditor
          items={data.formacion}
          onChange={(formacion) => update({ ...data, formacion })}
          create={() => ({ id: uid('edu'), institucion: '', titulo: '', anioInicio: '', anioFin: '', enCurso: false })}
          addLabel={f.addEducation}
          title={(e) => [e.titulo, e.institucion].filter(Boolean).join(' · ')}
        >
          {(e, set) => (
            <>
              <Field label={f.degree} value={e.titulo} placeholder={ph.degree} onChange={(v) => set({ titulo: v })} required />
              <Field label={f.institution} value={e.institucion} placeholder={ph.institution} onChange={(v) => set({ institucion: v })} required />
              <Field
                label={f.startYear}
                inputMode="numeric"
                placeholder={ph.year}
                value={e.anioInicio}
                mask={maskYear}
                onChange={(v) => set({ anioInicio: v })}
                validate={(v) => yearError('', v, t)}
                required
              />
              {!e.enCurso && (
                <Field
                  label={f.endYear}
                  inputMode="numeric"
                  placeholder={ph.year}
                  value={e.anioFin}
                  mask={maskYear}
                  onChange={(v) => set({ anioFin: v })}
                  validate={(v) => yearError(e.anioInicio, v, t)}
                  required
                />
              )}
              <label className="checkbox field-wide">
                <input type="checkbox" checked={e.enCurso} onChange={(ev) => set({ enCurso: ev.target.checked, anioFin: ev.target.checked ? '' : e.anioFin })} />
                {f.inProgress}
              </label>
            </>
          )}
        </ListEditor>
      );

    case 'competencias':
      return <ChipsEditor values={data.competencias} onChange={(competencias) => update({ ...data, competencias })} />;

    case 'habilidades':
      return (
        <ListEditor
          items={data.habilidadesTecnicas}
          onChange={(habilidadesTecnicas) => update({ ...data, habilidadesTecnicas })}
          create={() => ({ id: uid('hab'), herramienta: '', descripcion: '' })}
          addLabel={f.addSkill}
          title={(h) => h.herramienta}
        >
          {(h, set) => (
            <>
              <Field label={f.tool} value={h.herramienta} placeholder={ph.tool} onChange={(v) => set({ herramienta: v })} required />
              <Field label={f.description} value={h.descripcion} placeholder={ph.detail} onChange={(v) => set({ descripcion: v })} />
            </>
          )}
        </ListEditor>
      );

    case 'idiomas':
      return (
        <ListEditor
          items={data.idiomas}
          onChange={(idiomas) => update({ ...data, idiomas })}
          create={() => ({ id: uid('idi'), nombre: '', nivel: '' })}
          addLabel={f.addLanguage}
          title={(i) => i.nombre}
        >
          {(i, set) => (
            <>
              <Field label={f.language} value={i.nombre} placeholder={ph.language} onChange={(v) => set({ nombre: v })} required />
              <Field label={f.level} value={i.nivel} options={NIVELES_IDIOMA[idioma]} onChange={(v) => set({ nivel: v })} required />
            </>
          )}
        </ListEditor>
      );

    case 'certificaciones':
      return (
        <ListEditor
          items={data.certificaciones}
          onChange={(certificaciones) => update({ ...data, certificaciones })}
          create={() => ({ id: uid('cer'), curso: '', institucion: '' })}
          addLabel={f.addCertification}
          title={(c) => c.curso}
        >
          {(c, set) => (
            <>
              <Field label={f.course} value={c.curso} placeholder={ph.course} onChange={(v) => set({ curso: v })} required />
              <Field label={f.institution} value={c.institucion} placeholder={ph.issuer} onChange={(v) => set({ institucion: v })} />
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
          aria-label={t.sections.competencias}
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
