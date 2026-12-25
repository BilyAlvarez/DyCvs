import type { ReactNode } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { move, removeAt, updateAt } from '../../utils/list';
import Icon from './Icon';

interface Props<T extends { id: string }> {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  addLabel: string;
  title: (item: T) => string;
  children: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
}

export default function ListEditor<T extends { id: string }>({ items, onChange, create, addLabel, title, children }: Props<T>) {
  const { t } = useLang();

  return (
    <div className="list-editor">
      {items.length === 0 && <p className="empty">{t.form.empty}</p>}
      {items.map((item, i) => {
        const name = title(item).trim() || `${t.form.item} ${i + 1}`;
        return (
          <fieldset key={item.id} className="card-item">
            <legend className="sr-only">{name}</legend>
            <div className="card-item-head">
              <span className="card-item-title">{name}</span>
              <div className="card-item-tools">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onChange(move(items, i, i - 1))}
                  disabled={i === 0}
                  aria-label={`${t.form.moveUp}: ${name}`}
                  title={t.form.moveUp}
                >
                  <Icon name="up" size={16} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onChange(move(items, i, i + 1))}
                  disabled={i === items.length - 1}
                  aria-label={`${t.form.moveDown}: ${name}`}
                  title={t.form.moveDown}
                >
                  <Icon name="down" size={16} />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn-danger"
                  onClick={() => onChange(removeAt(items, i))}
                  aria-label={`${t.form.remove}: ${name}`}
                  title={t.form.remove}
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
            </div>
            <div className="grid-fields">
              {children(item, (patch) => onChange(updateAt(items, i, { ...item, ...patch })), i)}
            </div>
          </fieldset>
        );
      })}
      <button type="button" className="btn btn-dashed" onClick={() => onChange([...items, create()])}>
        <Icon name="plus" size={16} />
        {addLabel}
      </button>
    </div>
  );
}
