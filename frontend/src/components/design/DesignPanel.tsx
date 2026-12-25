import { useMemo } from 'react';
import type { CVSettings, Palette } from '../../types';
import { PALETTES, TEMPLATE_LIST, FONT_FAMILIES } from '../../data';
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

function Swatch({ palette }: { palette: Palette }) {
  const c = palette.colors;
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
  const { t, lang } = useLang();
  const d = t.design;
  const sample = useMemo(() => sampleCV(lang), [lang]);
  const set = (patch: Partial<CVSettings>) => onChange({ ...settings, ...patch });
  const palette = settings.palette ?? PALETTES[0];
  const isCustom = !PALETTES.some((p) => p.id === palette.id);
  const contrastInfo = isReadable(palette.colors.primary, palette.colors.textLight);
  const isClassic = !!TEMPLATES[settings.template].mono;

  const custom = (colors: Partial<Palette['colors']>) =>
    set({ palette: { id: 'custom', name: d.custom, colors: { ...palette.colors, ...colors } } });

  return (
    <div className="design">
      <section className="panel" aria-labelledby="d-template">
        <h2 className="panel-title" id="d-template">{d.template}</h2>
        <div className="choice-grid choice-grid-templates" role="radiogroup" aria-labelledby="d-template">
          {TEMPLATE_LIST.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={settings.template === id}
              className={'choice' + (settings.template === id ? ' is-active' : '')}
              onClick={() => set({ template: id, font: templateFont(id) })}
            >
              <Thumb>
                <CVPreview data={sample} palette={palette} template={id} font={templateFont(id)} />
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
          {FONT_FAMILIES.map((f) => (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={settings.font === f.id}
              className={'choice choice-font' + (settings.font === f.id ? ' is-active' : '')}
              style={{ fontFamily: f.family }}
              onClick={() => set({ font: f.id })}
            >
              <span className="font-sample">Aa</span>
              <span className="choice-name">{t.fonts[f.id]}</span>
            </button>
          ))}
        </div>
      </section>

      <section className={'panel' + (isClassic ? ' is-muted' : '')} aria-labelledby="d-palette">
        <h2 className="panel-title" id="d-palette">{d.palette}</h2>
        {isClassic && <p className="panel-hint">{t.templateHints.classic}</p>}
        <div className="choice-grid choice-grid-palettes" role="radiogroup" aria-labelledby="d-palette">
          {PALETTES.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={palette.id === p.id}
              className={'choice choice-palette' + (palette.id === p.id ? ' is-active' : '')}
              onClick={() => set({ palette: p })}
              disabled={isClassic}
            >
              <Swatch palette={p} />
              <span className="choice-name">{p.name}</span>
              {palette.id === p.id && <Icon name="check" size={16} className="choice-check" />}
            </button>
          ))}
        </div>

        <div className="custom-colors">
          <label className="color-field">
            <input
              type="color"
              value={palette.colors.primary}
              disabled={isClassic}
              onChange={(e) => custom({ primary: e.target.value, sidebar: e.target.value, textLight: ensureTextColor(e.target.value) })}
            />
            <span>{d.primary}</span>
          </label>
          <label className="color-field">
            <input type="color" value={palette.colors.accent} disabled={isClassic} onChange={(e) => custom({ accent: e.target.value })} />
            <span>{d.accent}</span>
          </label>
          <button
            type="button"
            className="btn btn-secondary swap-btn"
            onClick={() => custom(swapColors(palette.colors))}
            disabled={isClassic}
            aria-label={d.swap}
            title={d.swap}
          >
            <Icon name="swap" size={17} />
            <span>{d.swap}</span>
          </button>
          {isCustom && !isClassic && (
            <span className={'badge ' + (contrastInfo.pass ? 'badge-ok' : 'badge-bad')}>
              {d.contrast} {contrastInfo.ratio.toFixed(1)}:1 · {contrastInfo.pass ? d.contrastOk : d.contrastBad}
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
