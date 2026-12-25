import { useEffect, useRef, useState, type DragEvent } from 'react';
import Icon from '../ui/Icon';
import { useLang } from '../../i18n/LanguageContext';
import { readTextFile } from '../../utils/files';

type Mode = 'file' | 'paste';

interface Props {
  open: boolean;
  onClose: () => void;
  onImport: (text: string) => boolean;
}

export default function ImportDialog({ open, onClose, onImport }: Props) {
  const { t } = useLang();
  const im = t.importer;
  const dialog = useRef<HTMLDialogElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<Mode>('file');
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (typeof d.showModal !== 'function') d.toggleAttribute('open', open);
    else if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
    if (open) {
      setMode('file');
      setText('');
      setFileName('');
      setError('');
    }
  }, [open]);

  const loadFile = async (file?: File) => {
    if (!file) return;
    try {
      setText(await readTextFile(file));
      setFileName(file.name);
      setError('');
    } catch {
      setError(im.readError);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    loadFile(e.dataTransfer.files?.[0]);
  };

  const submit = () => {
    if (!text.trim()) {
      setError(mode === 'file' ? im.noFile : im.noText);
      return;
    }
    if (!onImport(text)) setError(im.invalid);
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setText('');
    setFileName('');
    setError('');
  };

  return (
    <dialog
      ref={dialog}
      className="confirm-dialog import-dialog"
      aria-labelledby="import-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      {open && (
        <div className="import-inner">
          <div className="import-head">
            <h2 id="import-title">{im.title}</h2>
            <button type="button" className="icon-btn" aria-label={t.confirm.cancel} onClick={onClose}>
              <Icon name="x" size={18} />
            </button>
          </div>
          <p className="import-sub">{im.subtitle}</p>

          <div className="segmented" role="tablist" aria-label={im.title}>
            {(['file', 'paste'] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                className={'segmented-btn' + (mode === m ? ' is-active' : '')}
                onClick={() => switchMode(m)}
              >
                <i className={'bi ' + (m === 'file' ? 'bi-upload' : 'bi-clipboard')} aria-hidden="true" />
                {m === 'file' ? im.fileTab : im.pasteTab}
              </button>
            ))}
          </div>

          {mode === 'file' ? (
            <button
              type="button"
              className={'dropzone' + (dragging ? ' is-dragging' : '') + (fileName ? ' has-file' : '')}
              onClick={() => fileInput.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              <i className={'bi ' + (fileName ? 'bi-file-earmark-check' : 'bi-cloud-arrow-up')} aria-hidden="true" />
              <strong>{fileName || im.drop}</strong>
              <span>{fileName ? im.change : im.browse}</span>
            </button>
          ) : (
            <textarea
              className="import-text"
              aria-label={im.pasteTab}
              placeholder={im.pastePlaceholder}
              value={text}
              rows={9}
              spellCheck={false}
              onChange={(e) => {
                setText(e.target.value);
                setError('');
              }}
            />
          )}

          {error && (
            <p className="import-error" role="alert">
              <Icon name="alert" size={14} />
              {error}
            </p>
          )}

          <div className="confirm-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t.confirm.cancel}
            </button>
            <button type="button" className="btn btn-primary" onClick={submit}>
              {im.submit}
            </button>
          </div>

          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            hidden
            data-testid="import-file"
            onChange={(e) => {
              loadFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
      )}
    </dialog>
  );
}
