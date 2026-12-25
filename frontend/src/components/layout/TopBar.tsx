import type { Idioma, Tema } from '../../types';
import { useLang } from '../../i18n/LanguageContext';
import Menu from '../ui/Menu';
import Icon from '../ui/Icon';
import Logo from '../ui/Logo';
import { serverExport } from '../../utils/api';

export type SaveStatus = 'saved' | 'saving' | 'error';

interface EditorActions {
  title: string;
  saveStatus: SaveStatus;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  busy: boolean;
  onPrint: () => void;
  onPdf: () => void;
  onWord: () => void;
  onExportJson: () => void;
  onSample: () => void;
  onReset: () => void;
}

interface Props {
  tema: Tema;
  onTema: (t: Tema) => void;
  onIdioma: (l: Idioma) => void;
  onHome: () => void;
  editor?: EditorActions;
}

const TEMA_ICON: Record<Tema, string> = { system: 'monitor', light: 'sun', dark: 'moon' };
const SIGUIENTE: Record<Tema, Tema> = { system: 'light', light: 'dark', dark: 'system' };

export default function TopBar({ tema, onTema, onIdioma, onHome, editor: e }: Props) {
  const { t, idioma } = useLang();
  const a = t.actions;
  const saveText = e && (e.saveStatus === 'saved' ? t.status.saved : e.saveStatus === 'saving' ? t.status.saving : t.status.notSaved);

  return (
    <header className="topbar">
      <button type="button" className="brand" onClick={onHome} aria-label={t.home.nav}>
        <Logo className="brand-logo" />
        <span className="brand-text">
          <strong>{t.appName}</strong>
          <span className="brand-tag">{e ? e.title : t.tagline}</span>
        </span>
      </button>

      {!e && <div id="topbar-search" className="topbar-search-slot" />}

      {e && (
        <span className={`save-status save-${e.saveStatus}`} role="status" aria-live="polite">
          <span className="save-dot" aria-hidden="true" />
          <span className="save-text">{saveText}</span>
        </span>
      )}

      <div className="topbar-actions">
        {e && (
          <button type="button" className="icon-btn home-btn" onClick={onHome} aria-label={t.home.nav} title={t.home.nav}>
            <Icon name="home" />
            <span className="hide-md">{t.home.nav}</span>
          </button>
        )}

        {e && (
          <div className="btn-group">
            <button type="button" className="icon-btn" onClick={e.onUndo} disabled={!e.canUndo} aria-label={`${a.undo} (Ctrl+Z)`} title={`${a.undo} (Ctrl+Z)`}>
              <Icon name="undo" />
            </button>
            <button type="button" className="icon-btn" onClick={e.onRedo} disabled={!e.canRedo} aria-label={`${a.redo} (Ctrl+Y)`} title={`${a.redo} (Ctrl+Y)`}>
              <Icon name="redo" />
            </button>
          </div>
        )}

        <button
          type="button"
          className="icon-btn lang-btn"
          onClick={() => onIdioma(idioma === 'es' ? 'en' : 'es')}
          aria-label={`${t.languageLabel}: ${idioma === 'es' ? 'Español' : 'English'}`}
          title={t.languageLabel}
        >
          <Icon name="globe" size={17} />
          <span>{idioma.toUpperCase()}</span>
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={() => onTema(SIGUIENTE[tema])}
          aria-label={`${a.theme}: ${t.themes[tema]}`}
          title={`${a.theme}: ${t.themes[tema]}`}
        >
          <Icon name={TEMA_ICON[tema]} />
        </button>

        {e && (
          <Menu
            label={a.more}
            triggerClassName="icon-btn"
            trigger={<Icon name="more" />}
            items={[
              { key: 'sample', label: a.sample, icon: <Icon name="sparkles" size={16} />, onSelect: e.onSample },
              { key: 'json', label: a.json, icon: <Icon name="file" size={16} />, onSelect: e.onExportJson },
              { key: 'reset', label: a.reset, icon: <Icon name="refresh" size={16} />, onSelect: e.onReset, danger: true, separatorBefore: true },
            ]}
          />
        )}

        {e && (
          <Menu
            label={a.export}
            triggerClassName="btn btn-primary"
            trigger={
              <>
                <Icon name="download" size={17} />
                <span className="hide-xs">{e.busy ? t.status.generating : a.export}</span>
              </>
            }
            items={[
              { key: 'print', label: a.print, icon: <Icon name="printer" size={16} />, onSelect: e.onPrint },
              ...(serverExport
                ? [
                    { key: 'pdf', label: a.pdf, icon: <Icon name="file" size={16} />, onSelect: e.onPdf, disabled: e.busy },
                    { key: 'word', label: a.word, icon: <Icon name="file" size={16} />, onSelect: e.onWord, disabled: e.busy },
                  ]
                : []),
            ]}
          />
        )}
      </div>
    </header>
  );
}
