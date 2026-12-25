import { useLang } from '../../i18n/LanguageContext';
import Icon from '../ui/Icon';

export type View = 'edit' | 'design' | 'preview';

const ICONS: Record<View, string> = { edit: 'edit', design: 'palette', preview: 'eye' };

interface Props {
  view: View;
  onChange: (v: View) => void;
  views: View[];
  variant: 'top' | 'bottom';
}

export default function ViewTabs({ view, onChange, views, variant }: Props) {
  const { t } = useLang();
  return (
    <div className={`view-tabs view-tabs-${variant}`} role="tablist" aria-label={t.appName}>
      {views.map((v) => (
        <button
          key={v}
          type="button"
          role="tab"
          id={`tab-${variant}-${v}`}
          aria-selected={view === v}
          aria-controls="contenido"
          className={view === v ? 'is-active' : ''}
          onClick={() => onChange(v)}
        >
          <Icon name={ICONS[v]} size={variant === 'bottom' ? 20 : 17} />
          <span>{t.views[v]}</span>
        </button>
      ))}
    </div>
  );
}
