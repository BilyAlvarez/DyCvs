import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import Icon from './Icon';

interface Options {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
}

type Ask = (o: Options) => Promise<boolean>;

const ConfirmContext = createContext<Ask>(() => Promise.resolve(false));

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<Options | null>(null);
  const resolver = useRef<(v: boolean) => void>();
  const dialog = useRef<HTMLDialogElement>(null);
  const confirmBtn = useRef<HTMLButtonElement>(null);
  const cancelBtn = useRef<HTMLButtonElement>(null);

  const ask = useCallback<Ask>((o) => {
    setOptions(o);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (value: boolean) => {
    resolver.current?.(value);
    resolver.current = undefined;
    setOptions(null);
  };

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const open = options !== null;
    if (typeof d.showModal !== 'function') d.toggleAttribute('open', open);
    else if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
    if (open) (options?.danger ? cancelBtn : confirmBtn).current?.focus();
  }, [options]);

  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      <dialog
        ref={dialog}
        className="confirm-dialog"
        role="alertdialog"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        onCancel={(e) => {
          e.preventDefault();
          close(false);
        }}
        onClick={(e) => {
          if (e.target === dialog.current) close(false);
        }}
      >
        {options && (
          <div className="confirm-inner">
            <span className={'confirm-icon' + (options.danger ? ' is-danger' : '')} aria-hidden="true">
              <Icon name={options.danger ? 'trash' : 'alert'} size={22} />
            </span>
            <h2 id="confirm-title">{options.title}</h2>
            <p id="confirm-message">{options.message}</p>
            <div className="confirm-actions">
              <button ref={cancelBtn} type="button" className="btn btn-secondary" onClick={() => close(false)}>
                {options.cancelLabel}
              </button>
              <button
                ref={confirmBtn}
                type="button"
                className={'btn ' + (options.danger ? 'btn-danger' : 'btn-primary')}
                onClick={() => close(true)}
              >
                {options.confirmLabel}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  return useContext(ConfirmContext);
}
