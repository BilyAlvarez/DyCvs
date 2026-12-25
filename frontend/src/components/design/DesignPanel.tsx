import { useMemo } from 'react';
import type { CVSettings, Paleta } from '../../types';
import { PALETAS, PLANTILLAS, TIPOGRAFIAS } from '../../data';
import { ensureTextColor, isReadable, swapColors } from '../../utils/contrast';
import { useLang } from '../../i18n/LanguageContext';
import Icon from '../ui/Icon';
import Thumb from '../ui/Thumb';
import CVPreview from '../preview/CVPreview';
import { sampleCV } from '../../sample';
import { TEMPLATES, templateFont } from '../../templates';

interface Props {
  settings: CVSettings;
  onChange: (s: CVSettings) => void;
}

function Swatch({ paleta }: { paleta: Paleta }) {
  const c = paleta.colors;
  return (
    <span className="swatch" aria-hidden="true">
      <span style={{ background: c.sidebar }} />
      <span style={{ background: c.primary }} />
      <span style={{ background: c.accent }} />
      <span style={{ background: c.background }} />
    </span>
  );
}

export default function DesignPanel({ settings, onChange }: Props) {
  const { t, idioma } = useLang();
  const d = t.design;
  const sample = useMemo(() => sampleCV(idioma), [idioma]);
  const set = (patch: Partial<CVSettings>) => onChange({ ...settings, ...patch });
  const paleta = settings.paleta ?? PALETAS[0];
  const isCustom = !PALETAS.some((p) => p.id === paleta.id);
  const contraste = isReadable(paleta.colors.primary, paleta.colors.textLight);
  const isClasico = !!TEMPLATES[settings.plantilla].mono;

  const custom = (colors: Partial<Paleta['colors']>) =>
    set({ paleta: { id: 'custom', name: d.custom, colors: { ...paleta.colors, ...colors } } });

  return (
    <div className="design">
      <section className="panel" aria-labelledby="d-template">
        <h2 className="panel-title" id="d-template">{d.template}</h2>
        <div className="choice-grid choice-grid-templates" role="radiogroup" aria-labelledby="d-template">
          {PLANTILLAS.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={settings.plantilla === id}
              className={'choice' + (settings.plantilla === id ? ' is-active' : '')}
              onClick={() => set({ plantilla: id, tipografia: templateFont(id) })}
            >
              <Thumb>
                <CVPreview data={sample} paleta={paleta} plantilla={id} tipografia={templateFont(id)} />
              </Thumb>
              <span className="choice-name">{t.templates[id]}</span>
              <span className="choice-hint">{t.templateHints[id]}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel" aria-labelledby="d-font">
        <h2 className="panel-title" id="d-font">{d.typography}</h2>
        <div className="choice-grid choice-grid-3" role="radiogroup" aria-labelledby="d-font">
          {TIPOGRAFIAS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={settings.tipografia === f.id}
              className={'choice choice-font' + (settings.tipografia === f.id ? ' is-active' : '')}
              style={{ fontFamily: f.family }}
              onClick={() => set({ tipografia: f.id })}
            >
              <span className="font-sample">Aa</span>
              <span className="choice-name">{t.fonts[f.id]}</span>
            </button>
          ))}
        </div>
      </section>

      <section className={'panel' + (isClasico ? ' is-muted' : '')} aria-labelledby="d-palette">
        <h2 className="panel-title" id="d-palette">{d.palette}</h2>
        {isClasico && <p className="panel-hint">{t.templateHints.clasico}</p>}
        <div className="choice-grid choice-grid-palettes" role="radiogroup" aria-labelledby="d-palette">
          {PALETAS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={paleta.id === p.id}
              className={'choice choice-palette' + (paleta.id === p.id ? ' is-active' : '')}
              onClick={() => set({ paleta: p })}
              disabled={isClasico}
            >
              <Swatch paleta={p} />
              <span className="choice-name">{p.name}</span>
              {paleta.id === p.id && <Icon name="check" size={16} className="choice-check" />}
            </button>
          ))}
        </div>

        <div className="custom-colors">
          <label className="color-field">
            <input
              type="color"
              value={paleta.colors.primary}
              disabled={isClasico}
              onChange={(e) => custom({ primary: e.target.value, sidebar: e.target.value, textLight: ensureTextColor(e.target.value) })}
            />
            <span>{d.primary}</span>
          </label>
          <label className="color-field">
            <input type="color" value={paleta.colors.accent} disabled={isClasico} onChange={(e) => custom({ accent: e.target.value })} />
            <span>{d.accent}</span>
          </label>
          <button
            type="button"
            className="btn btn-secondary swap-btn"
            onClick={() => custom(swapColors(paleta.colors))}
            disabled={isClasico}
            aria-label={d.swap}
            title={d.swap}
          >
            <Icon name="swap" size={17} />
            <span>{d.swap}</span>
          </button>
          {isCustom && !isClasico && (
            <span className={'badge ' + (contraste.pass ? 'badge-ok' : 'badge-bad')}>
              {d.contrast} {contraste.ratio.toFixed(1)}:1 · {contraste.pass ? d.contrastOk : d.contrastBad}
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
