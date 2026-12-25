import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Draft, PlantillaId } from '../../types';
import { PALETAS, PLANTILLAS } from '../../data';
import { useLang } from '../../i18n/LanguageContext';
import { completeness } from '../../utils/completeness';
import { draftTitle } from '../../utils/drafts';
import { sampleCV } from '../../sample';
import CVPreview from '../preview/CVPreview';
import Icon from '../ui/Icon';
import Thumb from '../ui/Thumb';
import { templateFont } from '../../templates';
import { useMediaQuery } from '../../state/useMediaQuery';

interface Props {
  drafts: Draft[];
  onOpen: (id: string) => void;
  onCreate: (plantilla?: PlantillaId) => void;
  onSample: () => void;
  onImport: () => void;
  onRename: (id: string, name: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}

const fold = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const searchable = (d: Draft, templateName: string) =>
  fold(
    [
      draftTitle(d),
      d.data.datosPersonales.nombre,
      d.data.perfil.titulo,
      templateName,
      ...d.data.experiencia.flatMap((e) => [e.cargo, e.empresa]),
      ...d.data.formacion.flatMap((f) => [f.titulo, f.institucion]),
    ].join(' ')
  );

const PAGE = 5;

export const isBlank = (d: Draft) => !d.name.trim() && completeness(d.data) === 0 && !d.data.datosPersonales.nombre.trim();


function DraftCard({ draft, onOpen, onRename, onDuplicate, onDelete }: { draft: Draft } & Pick<Props, 'onOpen' | 'onRename' | 'onDuplicate' | 'onDelete'>) {
  const { t, idioma } = useLang();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(draft.name);
  const title = draftTitle(draft) || t.drafts.untitled;
  const pct = completeness(draft.data);
  const fmt = new Intl.DateTimeFormat(idioma, { dateStyle: 'medium', timeStyle: 'short' });
  const s = draft.settings;

  const commit = () => {
    setEditing(false);
    if (name.trim() !== draft.name) onRename(draft.id, name.trim());
  };

  return (
    <li className="draft-card">
      <button type="button" className="draft-card-thumb" onClick={() => onOpen(draft.id)} aria-label={`${t.drafts.open}: ${title}`}>
        <Thumb>
          <CVPreview data={draft.data} paleta={s.paleta ?? PALETAS[0]} plantilla={s.plantilla} tipografia={s.tipografia} />
        </Thumb>
        <span className="draft-card-pct">{pct}%</span>
      </button>
      <div className="draft-card-body">
        {editing ? (
          <input
            className="input draft-rename"
            value={name}
            autoFocus
            maxLength={80}
            placeholder={draft.data.datosPersonales.nombre || t.drafts.untitled}
            aria-label={t.drafts.rename}
            onChange={(e) => setName(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') {
                setName(draft.name);
                setEditing(false);
              }
            }}
          />
        ) : (
          <h3 className="draft-card-title" title={title}>
            {title}
          </h3>
        )}
        <p className="draft-card-meta">
          {t.templates[s.plantilla]} · {t.drafts.edited} {fmt.format(draft.updatedAt)}
        </p>
        <div className="draft-card-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t.status.complete}>
          <span style={{ width: `${pct}%` }} />
        </div>
        <div className="draft-card-tools">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpen(draft.id)}>
            {t.drafts.open}
          </button>
          <button type="button" className="icon-btn" onClick={() => setEditing(true)} aria-label={`${t.drafts.rename}: ${title}`} title={t.drafts.rename}>
            <Icon name="pencil" size={17} />
          </button>
          <button type="button" className="icon-btn" onClick={() => onDuplicate(draft.id)} aria-label={`${t.drafts.duplicate}: ${title}`} title={t.drafts.duplicate}>
            <Icon name="copy" size={17} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-danger"
            onClick={() => onDelete(draft.id)}
            aria-label={`${t.drafts.delete}: ${title}`}
            title={t.drafts.delete}
          >
            <Icon name="trash" size={17} />
          </button>
        </div>
      </div>
    </li>
  );
}

export default function Home(props: Props) {
  const { t, idioma } = useLang();
  const h = t.home;
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const sample = sampleCV(idioma);
  const terms = fold(query).split(/\s+/).filter(Boolean);
  const visible = [...props.drafts]
    .filter((d) => !isBlank(d))
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .filter((d) => {
      if (!terms.length) return true;
      const text = searchable(d, t.templates[d.settings.plantilla]);
      return terms.every((term) => text.includes(term));
    });
  const total = props.drafts.filter((d) => !isBlank(d)).length;
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [expanded, setExpanded] = useState(false);
  const barSearchRef = useRef<HTMLLabelElement>(null);
  const compact = useMediaQuery('(max-width: 719px)');
  const hasSearch = total > 0;

  useEffect(() => {
    setSlot(document.getElementById('topbar-search'));
  }, []);

  useEffect(() => {
    if (!compact) setExpanded(false);
  }, [compact]);

  useEffect(() => {
    if (expanded) barSearchRef.current?.querySelector('input')?.focus({ preventScroll: true });
  }, [expanded]);

  const changeQuery = (value: string) => {
    setQuery(value);
    setLimit(PAGE);
    const head = document.getElementById('h-drafts');
    if (value && head && head.getBoundingClientRect().top < 0) head.scrollIntoView?.({ block: 'start' });
  };

  const barSearch =
    hasSearch && slot
      ? createPortal(
          compact && !expanded ? (
            <button type="button" className="icon-btn bar-search-toggle" onClick={() => setExpanded(true)} aria-label={h.search} title={h.search}>
              <Icon name="search" />
              {query && <span className="bar-search-dot" aria-hidden="true" />}
            </button>
          ) : (
            <div className={'bar-search-wrap' + (compact ? ' is-overlay' : '')}>
              {compact && (
                <button type="button" className="icon-btn" onClick={() => setExpanded(false)} aria-label={h.closeSearch} title={h.closeSearch}>
                  <Icon name="left" />
                </button>
              )}
              <label ref={barSearchRef} className="home-search bar-search">
                <Icon name="search" size={16} />
                <span className="sr-only">{h.search}</span>
                <input
                  type="search"
                  value={query}
                  placeholder={h.search}
                  onChange={(e) => changeQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Escape') return;
                    if (query) changeQuery('');
                    else setExpanded(false);
                  }}
                />
                {query && (
                  <button type="button" className="icon-btn" onClick={() => changeQuery('')} aria-label={h.clear} title={h.clear}>
                    <Icon name="x" size={16} />
                  </button>
                )}
              </label>
            </div>
          ),
          slot
        )
      : null;

  return (
    <main className="home" id="contenido" tabIndex={-1}>
      {barSearch}
      <h1 className="sr-only">{h.title}</h1>

      <section className="home-section" aria-labelledby="h-start">
        <h2 id="h-start">{h.start}</h2>
        <div className="quick-grid">
          <button type="button" className="quick-card quick-primary" onClick={() => props.onCreate()}>
            <span className="quick-icon">
              <Icon name="plus" size={22} />
            </span>
            <span>
              <strong>{h.newCv}</strong>
              <small>{h.newCvHint}</small>
            </span>
          </button>
          <button type="button" className="quick-card" onClick={props.onSample}>
            <span className="quick-icon">
              <Icon name="sparkles" size={22} />
            </span>
            <span>
              <strong>{h.sample}</strong>
              <small>{h.sampleHint}</small>
            </span>
          </button>
          <button type="button" className="quick-card" onClick={props.onImport}>
            <span className="quick-icon">
              <Icon name="upload" size={22} />
            </span>
            <span>
              <strong>{h.import}</strong>
              <small>{h.importHint}</small>
            </span>
          </button>
        </div>
      </section>

      {total > 0 && (
        <section className="home-section" aria-labelledby="h-drafts">
          <div className="home-section-head">
            <h2 id="h-drafts">{t.drafts.title}</h2>
            {total > 0 && <span className="home-count">{terms.length ? `${visible.length} / ${total}` : total}</span>}
          </div>
          {visible.length > 0 ? (
            <ul className="draft-grid">
              {visible.slice(0, limit).map((d) => (
                <DraftCard key={d.id} draft={d} onOpen={props.onOpen} onRename={props.onRename} onDuplicate={props.onDuplicate} onDelete={props.onDelete} />
              ))}
            </ul>
          ) : (
            <p className="home-empty">{h.noResults}</p>
          )}
          {visible.length > PAGE && (
            <div className="show-more">
              {limit < visible.length ? (
                <button type="button" className="btn btn-secondary" onClick={() => setLimit((l) => l + PAGE)}>
                  <Icon name="down" size={16} />
                  {h.showMore} ({visible.length - limit})
                </button>
              ) : (
                <button type="button" className="btn btn-secondary" onClick={() => setLimit(PAGE)}>
                  <Icon name="up" size={16} />
                  {h.showLess}
                </button>
              )}
            </div>
          )}
        </section>
      )}

      <section className="home-section" aria-labelledby="h-templates">
        <h2 id="h-templates">{h.templates}</h2>
        <ul className="template-grid">
          {PLANTILLAS.map((id) => (
            <li key={id}>
              <button type="button" className="template-card" onClick={() => props.onCreate(id)}>
                <Thumb>
                  <CVPreview data={sample} paleta={PALETAS[0]} plantilla={id} tipografia={templateFont(id)} />
                </Thumb>
                <span className="template-card-body">
                  <strong>{t.templates[id]}</strong>
                  <small>{t.templateHints[id]}</small>
                  <span className="template-card-cta">{h.useTemplate}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
