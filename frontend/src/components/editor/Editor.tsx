import { useEffect, useRef, useState } from 'react';
import type { CVData, ModoEntrada, SectionKey } from '../../types';
import { useLang } from '../../i18n/LanguageContext';
import { SECTION_ORDER, sectionStatus } from '../../utils/completeness';
import { firstInvalidSection, validateSection } from '../../utils/validation';
import SectionFields, { type Update } from './SectionFields';
import { ShowErrorsContext } from '../ui/ShowErrors';
import { useToast } from '../ui/Toast';
import Icon from '../ui/Icon';

export const SECTION_ICONS: Record<SectionKey, string> = {
  personal: 'user',
  perfil: 'idcard',
  experiencia: 'briefcase',
  formacion: 'school',
  competencias: 'star',
  habilidades: 'code',
  idiomas: 'languages',
  certificaciones: 'award',
};

interface Props {
  data: CVData;
  update: Update;
  modo: ModoEntrada;
  active: SectionKey;
  onActive: (s: SectionKey) => void;
  onFinish: () => void;
  onSkip: () => void;
}

export default function Editor(props: Props) {
  return props.modo === 'wizard' ? <Wizard {...props} /> : <Tabs {...props} />;
}

function SectionPanel({ section, data, update, done }: { section: SectionKey; data: CVData; update: Update; done: boolean }) {
  const { t } = useLang();
  return (
    <section className="panel" id={`sec-${section}`} aria-labelledby={`sec-${section}-title`}>
      <header className="panel-head">
        <span className={'panel-icon' + (done ? ' panel-icon-done' : '')}>
          <Icon name={done ? 'check' : SECTION_ICONS[section]} size={18} />
        </span>
        <div>
          <h2 className="panel-title" id={`sec-${section}-title`}>
            {t.sections[section]}
          </h2>
          <p className="panel-hint">{t.sectionHints[section]}</p>
        </div>
      </header>
      <SectionFields section={section} data={data} update={update} />
    </section>
  );
}

function Tabs({ data, update, active, onActive }: Props) {
  const { t } = useLang();
  const status = sectionStatus(data);
  const invalid = Object.fromEntries(SECTION_ORDER.map((s) => [s, validateSection(s, data, t).length > 0])) as Record<SectionKey, boolean>;
  const list = useRef<HTMLDivElement>(null);
  const index = SECTION_ORDER.indexOf(active);
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => setEdges({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => {
      el.removeEventListener('scroll', measure);
      ro?.disconnect();
    };
  }, []);

  const scrollBy = (dir: 1 | -1) => {
    const el = list.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: 'smooth' });
  };

  const select = (i: number, focus = false) => {
    const next = SECTION_ORDER[(i + SECTION_ORDER.length) % SECTION_ORDER.length];
    onActive(next);
    const btn = list.current?.querySelector<HTMLButtonElement>(`#tab-${next}`);
    btn?.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    if (focus) btn?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: SECTION_ORDER.length - 1 };
    if (e.key in keys) {
      e.preventDefault();
      select(keys[e.key], true);
    }
  };

  return (
    <form className="editor" onSubmit={(e) => e.preventDefault()} noValidate>
      <div className="tabs-scroller">
      {edges.left && (
        <button type="button" className="scroll-arrow scroll-arrow-left" onClick={() => scrollBy(-1)} aria-label={t.home.scrollLeft} title={t.home.scrollLeft}>
          <Icon name="left" size={20} />
        </button>
      )}
      <div className="section-tabs" role="tablist" aria-label={t.editTabs} ref={list} onKeyDown={onKeyDown}>
        {SECTION_ORDER.map((s, i) => (
          <button
            key={s}
            type="button"
            role="tab"
            id={`tab-${s}`}
            aria-selected={s === active}
            aria-controls={`tabpanel-${s}`}
            tabIndex={s === active ? 0 : -1}
            className={'section-tab' + (s === active ? ' is-active' : '') + (status[s] ? ' is-done' : '') + (invalid[s] ? ' is-invalid' : '')}
            onClick={() => select(i)}
          >
            <Icon name={invalid[s] ? 'alert' : status[s] ? 'check' : SECTION_ICONS[s]} size={16} />
            <span>{t.sections[s]}</span>
          </button>
        ))}
      </div>
      {edges.right && (
        <button type="button" className="scroll-arrow scroll-arrow-right" onClick={() => scrollBy(1)} aria-label={t.home.scrollRight} title={t.home.scrollRight}>
          <Icon name="right" size={20} />
        </button>
      )}
      </div>

      <div role="tabpanel" id={`tabpanel-${active}`} aria-labelledby={`tab-${active}`}>
        <SectionPanel section={active} data={data} update={update} done={status[active]} />
      </div>

      <div className="tab-pager">
        <button type="button" className="btn btn-secondary" onClick={() => select(index - 1)} disabled={index === 0}>
          <Icon name="left" size={16} />
          <span>{index > 0 ? t.sections[SECTION_ORDER[index - 1]] : t.wizard.back}</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => select(index + 1)} disabled={index === SECTION_ORDER.length - 1}>
          <span>{index < SECTION_ORDER.length - 1 ? t.sections[SECTION_ORDER[index + 1]] : t.wizard.next}</span>
          <Icon name="right" size={16} />
        </button>
      </div>
    </form>
  );
}

function Wizard({ data, update, active, onActive, onFinish, onSkip }: Props) {
  const { t } = useLang();
  const toast = useToast();
  const [showErrors, setShowErrors] = useState(false);
  const status = sectionStatus(data);
  const current = SECTION_ORDER.indexOf(active);
  const last = current === SECTION_ORDER.length - 1;

  const go = (i: number) => {
    setShowErrors(false);
    onActive(SECTION_ORDER[i]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reject = (labels: string[], prefix: string) => {
    setShowErrors(true);
    toast(`${prefix}: ${labels.join(', ')}`, 'error');
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.editor [aria-invalid="true"]')?.focus());
  };

  const next = () => {
    const missing = validateSection(active, data, t);
    if (missing.length) return reject(missing, t.validation.fix);
    if (!last) return go(current + 1);
    const pending = firstInvalidSection(data, t);
    if (pending) {
      onActive(pending);
      return reject(validateSection(pending, data, t), `${t.validation.finishFix} «${t.sections[pending]}»`);
    }
    onFinish();
  };

  const jumpTo = (i: number) => {
    if (i <= current) return go(i);
    const blocked = SECTION_ORDER.slice(0, i).find((s) => validateSection(s, data, t).length > 0);
    if (blocked) {
      onActive(blocked);
      return reject(validateSection(blocked, data, t), t.validation.fix);
    }
    go(i);
  };

  return (
    <form className="editor wizard" onSubmit={(e) => e.preventDefault()} noValidate>
      <div className="wizard-intro">
        <div>
          <h2 className="wizard-title">{t.wizard.title}</h2>
          <p className="panel-hint">
            {t.wizard.step} {current + 1} {t.wizard.of} {SECTION_ORDER.length} · {t.sections[active]}
          </p>
        </div>
        <button type="button" className="btn btn-link" onClick={onSkip}>
          {t.wizard.skip}
        </button>
      </div>

      <nav className="wizard-steps" aria-label={t.wizard.title}>
        <div className="wizard-track" aria-hidden="true">
          <span style={{ width: `${(current / (SECTION_ORDER.length - 1)) * 100}%` }} />
        </div>
        <ol>
          {SECTION_ORDER.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                className={'wizard-dot' + (i === current ? ' is-current' : '') + (status[s] ? ' is-done' : '')}
                aria-current={i === current ? 'step' : undefined}
                aria-label={`${t.wizard.step} ${i + 1}: ${t.sections[s]}`}
                title={t.sections[s]}
                onClick={() => jumpTo(i)}
              >
                {status[s] && i !== current ? <Icon name="check" size={14} /> : i + 1}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <ShowErrorsContext.Provider value={showErrors}>
        <SectionPanel section={active} data={data} update={update} done={status[active]} />
      </ShowErrorsContext.Provider>

      <div className="wizard-actions">
        <button type="button" className="btn btn-secondary" onClick={() => go(current - 1)} disabled={current === 0}>
          {t.wizard.back}
        </button>
        <button type="button" className="btn btn-primary" onClick={next}>
          {last ? t.wizard.finish : t.wizard.next}
        </button>
      </div>
    </form>
  );
}
