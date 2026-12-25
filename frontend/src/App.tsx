import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CVData, CVSettings, Draft, DraftStore, Idioma, ModoEntrada, PlantillaId, Prefs, SectionKey, Tema } from './types';
import { DEFAULT_SETTINGS, PALETAS, emptyCV } from './data';
import { sampleCV } from './sample';
import { LanguageProvider } from './i18n/LanguageContext';
import { translations } from './i18n/translations';
import { useHistory } from './state/useHistory';
import { useMediaQuery } from './state/useMediaQuery';
import { STORAGE_VERSION, normalizeData, normalizeSettings } from './utils/normalize';
import { createDraft, draftTitle, loadDrafts, loadPrefs, saveDrafts, savePrefs } from './utils/drafts';
import { generateFile, type ExportFormat } from './utils/api';
import { downloadBlob } from './utils/files';
import { slug } from './utils/format';
import { ToastProvider, useToast } from './components/ui/Toast';
import { ConfirmProvider, useConfirm } from './components/ui/Confirm';
import TopBar, { type SaveStatus } from './components/layout/TopBar';
import SectionNav from './components/layout/SectionNav';
import ViewTabs, { type View } from './components/layout/ViewTabs';
import Home, { isBlank } from './components/home/Home';
import ImportDialog from './components/home/ImportDialog';
import SiteFooter from './components/layout/SiteFooter';
import { templateFont } from './templates';
import Editor from './components/editor/Editor';
import DesignPanel from './components/design/DesignPanel';
import CVPreview from './components/preview/CVPreview';
import PreviewPane from './components/preview/PreviewPane';

interface Doc {
  data: CVData;
  settings: CVSettings;
}

type Screen = 'home' | 'editor';

export default function App() {
  return (
    <ToastProvider>
      <ConfirmProvider>
        <Shell />
      </ConfirmProvider>
    </ToastProvider>
  );
}

function Shell() {
  const toast = useToast();
  const confirm = useConfirm();
  const [store, setStore] = useState<DraftStore>(loadDrafts);
  const [initial] = useState(() => store.drafts.find((d) => d.id === store.currentId) ?? store.drafts[0]);
  const [prefs, setPrefs] = useState<Prefs>(() => loadPrefs({ idioma: initial.settings.idioma, tema: initial.settings.tema }));
  const history = useHistory<Doc>(() => ({
    data: initial.data,
    settings: initial.settings,
  }));
  const doc = history.value;
  const data = doc.data;
  const [modo, setModo] = useState<ModoEntrada>(initial.settings.modo);
  const [screen, setScreen] = useState<Screen>('home');
  const [view, setView] = useState<View>('edit');
  const [active, setActive] = useState<SectionKey>('personal');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [busy, setBusy] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const docRef = useRef(doc);
  const saved = useRef({
    data: initial.data,
    settings: initial.settings,
    modo: initial.settings.modo,
  });
  const wide = useMediaQuery('(min-width: 1024px)');

  docRef.current = doc;
  const settings = useMemo<CVSettings>(() => ({ ...doc.settings, modo, idioma: prefs.idioma, tema: prefs.tema }), [doc.settings, modo, prefs]);
  const t = translations[prefs.idioma];
  const paleta = settings.paleta ?? PALETAS[0];

  const currentDraft = store.drafts.find((d) => d.id === store.currentId);
  const baseName = slug(currentDraft?.name || data.datosPersonales.nombre) || 'cv';

  const withDoc = (prev: DraftStore): DraftStore => ({
    ...prev,
    drafts: prev.drafts.map((d) =>
      d.id === prev.currentId && (d.data !== doc.data || d.settings.modo !== modo || !sameSettings(d.settings, doc.settings))
        ? {
            ...d,
            data: doc.data,
            settings: { ...doc.settings, modo },
            updatedAt: Date.now(),
          }
        : d,
    ),
  });

  useEffect(() => {
    const s = saved.current;
    if (s.data === doc.data && s.settings === doc.settings && s.modo === modo) return;
    setSaveStatus('saving');
    const id = setTimeout(() => {
      saved.current = { data: doc.data, settings: doc.settings, modo };
      setStore((prev) => ({
        ...prev,
        drafts: prev.drafts.map((d) =>
          d.id === prev.currentId
            ? {
                ...d,
                data: doc.data,
                settings: { ...doc.settings, modo },
                updatedAt: Date.now(),
              }
            : d,
        ),
      }));
    }, 400);
    return () => clearTimeout(id);
  }, [doc, modo]);

  useEffect(() => {
    setSaveStatus(saveDrafts(store) ? 'saved' : 'error');
  }, [store]);

  useEffect(() => {
    savePrefs(prefs);
    document.documentElement.lang = prefs.idioma;
    document.title = `${t.appName} · ${t.tagline}`;
    const root = document.documentElement;
    if (prefs.tema === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', prefs.tema);
  }, [prefs, t]);

  useEffect(() => {
    if (wide && view === 'preview') setView('edit');
  }, [wide, view]);

  useEffect(() => {
    if (screen !== 'editor') return;
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) {
        e.preventDefault();
        history.undo();
      } else if (k === 'y' || (k === 'z' && e.shiftKey)) {
        e.preventDefault();
        history.redo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [history, screen]);

  const update = useCallback((next: CVData, group?: string) => history.set({ ...docRef.current, data: next }, group), [history]);
  const setDesign = useCallback((s: CVSettings) => history.set({ ...docRef.current, settings: s }, 'design'), [history]);
  const setIdioma = useCallback((idioma: Idioma) => setPrefs((p) => ({ ...p, idioma })), []);
  const setTema = (tema: Tema) => setPrefs((p) => ({ ...p, tema }));

  const openIn = (next: DraftStore, draft: Draft, toScreen: Screen = 'editor') => {
    saved.current = {
      data: draft.data,
      settings: draft.settings,
      modo: draft.settings.modo,
    };
    setStore({ ...next, currentId: draft.id });
    history.reset({ data: draft.data, settings: draft.settings });
    setModo(draft.settings.modo);
    setActive('personal');
    setView('edit');
    setScreen(toScreen);
    window.scrollTo({ top: 0 });
  };

  const addAndOpen = (draft: Draft) => {
    const next = withDoc(store);
    openIn({ ...next, drafts: [...next.drafts, draft] }, draft);
  };

  const goHome = () => {
    setStore(withDoc(store));
    saved.current = { data: doc.data, settings: doc.settings, modo };
    setScreen('home');
    window.scrollTo({ top: 0 });
  };

  const openDraft = (id: string) => {
    const next = withDoc(store);
    const draft = next.drafts.find((d) => d.id === id);
    if (draft) openIn(next, draft);
  };

  const createNew = (plantilla?: PlantillaId) => {
    const base: CVSettings = {
      ...DEFAULT_SETTINGS,
      plantilla: plantilla ?? DEFAULT_SETTINGS.plantilla,
      tipografia: plantilla ? templateFont(plantilla) : DEFAULT_SETTINGS.tipografia,
      modo: 'wizard',
    };
    const next = withDoc(store);
    const blank = next.drafts.find(isBlank);
    if (blank) {
      const reused = { ...blank, settings: base, updatedAt: Date.now() };
      openIn(
        {
          ...next,
          drafts: next.drafts.map((d) => (d.id === blank.id ? reused : d)),
        },
        reused,
      );
    } else {
      addAndOpen(createDraft(emptyCV(), base));
    }
    toast(t.drafts.created, 'success');
  };

  const createSample = () => {
    addAndOpen(
      createDraft(sampleCV(prefs.idioma), {
        ...DEFAULT_SETTINGS,
        modo: 'form',
      }),
    );
    toast(t.status.sampleLoaded, 'success');
  };

  const importJson = (text: string): boolean => {
    try {
      const parsed = JSON.parse(text);
      const raw = parsed && parsed.data ? parsed.data : parsed;
      if (!raw || typeof raw !== 'object' || !('datosPersonales' in raw)) throw new Error('formato');
      const s = parsed.settings ? normalizeSettings(parsed.settings) : { ...DEFAULT_SETTINGS };
      addAndOpen(createDraft(normalizeData(raw), { ...s, modo: 'form' }));
      setImportOpen(false);
      toast(t.status.imported, 'success');
      return true;
    } catch {
      toast(t.status.importError, 'error');
      return false;
    }
  };

  const renameDraft = (id: string, name: string) => {
    setStore((prev) => ({
      ...prev,
      drafts: prev.drafts.map((d) => (d.id === id ? { ...d, name, updatedAt: Date.now() } : d)),
    }));
    toast(t.drafts.renamed, 'success');
  };

  const duplicateDraft = (id: string) => {
    const next = withDoc(store);
    const source = next.drafts.find((d) => d.id === id);
    if (!source) return;
    const copy = createDraft(normalizeData(JSON.parse(JSON.stringify(source.data))), { ...source.settings, modo: 'form' });
    copy.name = source.name;
    setStore({ ...next, drafts: [...next.drafts, copy] });
    toast(t.drafts.duplicated, 'success');
  };

  const deleteDraft = async (id: string) => {
    const ok = await confirm({
      title: t.confirm.deleteTitle,
      message: t.drafts.confirmDelete,
      confirmLabel: t.confirm.deleteAction,
      cancelLabel: t.confirm.cancel,
      danger: true,
    });
    if (!ok) return;
    const rest = withDoc(store).drafts.filter((d) => d.id !== id);
    if (id === store.currentId || !rest.length) {
      const fallback = rest.length ? [...rest].sort((a, b) => b.updatedAt - a.updatedAt)[0] : createDraft();
      openIn({ ...store, drafts: rest.length ? rest : [fallback] }, fallback, 'home');
    } else {
      setStore((prev) => ({
        ...prev,
        drafts: prev.drafts.filter((d) => d.id !== id),
      }));
    }
    toast(t.drafts.deleted);
  };

  const loadSampleHere = async () => {
    const ok = await confirm({
      title: t.confirm.sampleTitle,
      message: t.status.confirmSample,
      confirmLabel: t.confirm.sampleAction,
      cancelLabel: t.confirm.cancel,
    });
    if (!ok) return;
    history.replace({ ...doc, data: sampleCV(prefs.idioma) });
    setModo('form');
    setActive('personal');
    toast(t.status.sampleLoaded, 'success');
  };

  const resetHere = async () => {
    const ok = await confirm({
      title: t.confirm.resetTitle,
      message: t.status.confirmReset,
      confirmLabel: t.confirm.resetAction,
      cancelLabel: t.confirm.cancel,
      danger: true,
    });
    if (!ok) return;
    history.replace({ ...doc, data: emptyCV() });
    setModo('wizard');
    setActive('personal');
    toast(t.status.resetDone);
  };

  const exportFile = async (format: ExportFormat) => {
    setBusy(true);
    toast(t.status.generating);
    try {
      const blob = await generateFile(format, { data, paleta, settings });
      downloadBlob(blob, `CV-${baseName}.${format === 'pdf' ? 'pdf' : 'docx'}`);
      toast(t.status.generated, 'success');
    } catch {
      toast(t.status.error, 'error');
    } finally {
      setBusy(false);
    }
  };

  const exportJson = () => {
    const payload = { version: STORAGE_VERSION, data, settings };
    downloadBlob(
      new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      }),
      `CV-${baseName}.json`,
    );
  };

  const selectSection = (s: SectionKey) => {
    setActive(s);
    setView('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finishWizard = () => {
    setModo('form');
    setActive('personal');
    toast(t.status.created, 'success');
    if (!wide) setView('preview');
    window.scrollTo({ top: 0 });
  };

  const skipWizard = () => {
    setModo('form');
    setActive('personal');
    window.scrollTo({ top: 0 });
  };

  const editorTitle = (currentDraft && draftTitle({ ...currentDraft, data })) || t.drafts.untitled;
  const preview = <CVPreview data={data} paleta={paleta} plantilla={settings.plantilla} tipografia={settings.tipografia} />;

  return (
    <LanguageProvider idioma={prefs.idioma} setIdioma={setIdioma}>
      <a className="skip-link" href="#contenido">
        {t.skipToContent}
      </a>
      <div className="app" data-view={screen === 'editor' ? view : 'home'} data-screen={screen}>
        <TopBar
          tema={prefs.tema}
          onTema={setTema}
          onIdioma={setIdioma}
          onHome={goHome}
          editor={
            screen === 'editor'
              ? {
                  title: editorTitle,
                  saveStatus,
                  canUndo: history.canUndo,
                  canRedo: history.canRedo,
                  onUndo: history.undo,
                  onRedo: history.redo,
                  busy,
                  onPrint: () => window.print(),
                  onPdf: () => exportFile('pdf'),
                  onWord: () => exportFile('word'),
                  onExportJson: exportJson,
                  onSample: loadSampleHere,
                  onReset: resetHere,
                }
              : undefined
          }
        />

        {screen === 'home' ? (
          <>
            <Home
              drafts={store.drafts}
              onOpen={openDraft}
              onCreate={createNew}
              onSample={createSample}
              onImport={() => setImportOpen(true)}
              onRename={renameDraft}
              onDuplicate={duplicateDraft}
              onDelete={deleteDraft}
            />
            <SiteFooter />
          </>
        ) : (
          <>
            <div className="workspace">
              <aside className="workspace-nav">
                <SectionNav data={data} active={active} onSelect={selectSection} />
              </aside>

              <main className="workspace-main" id="contenido" tabIndex={-1}>
                {wide && <ViewTabs variant="top" view={view} onChange={setView} views={['edit', 'design']} />}
                {view === 'design' ? (
                  <DesignPanel settings={settings} onChange={setDesign} />
                ) : view === 'edit' ? (
                  <Editor data={data} update={update} modo={modo} active={active} onActive={setActive} onFinish={finishWizard} onSkip={skipWizard} />
                ) : null}
                <SiteFooter compact />
              </main>

              <section className="workspace-preview" aria-label={t.views.preview}>
                <PreviewPane>{preview}</PreviewPane>
              </section>
            </div>

            {!wide && <ViewTabs variant="bottom" view={view} onChange={setView} views={['edit', 'design', 'preview']} />}
          </>
        )}
      </div>

      {screen === 'editor' && (
        <div className="print-root" aria-hidden="true">
          {preview}
        </div>
      )}

      <ImportDialog open={importOpen} onClose={() => setImportOpen(false)} onImport={importJson} />
    </LanguageProvider>
  );
}

function sameSettings(a: CVSettings, b: CVSettings): boolean {
  return a.paleta === b.paleta && a.plantilla === b.plantilla && a.tipografia === b.tipografia;
}
