import type { CVData, SectionKey } from '../../types';
import { useLang } from '../../i18n/LanguageContext';
import { SECTION_ORDER, completeness, sectionStatus } from '../../utils/completeness';
import { SECTION_ICONS } from '../editor/Editor';
import Icon from '../ui/Icon';

interface Props {
  data: CVData;
  active: SectionKey;
  onSelect: (s: SectionKey) => void;
}

export default function SectionNav({ data, active, onSelect }: Props) {
  const { t } = useLang();
  const pct = completeness(data);
  const status = sectionStatus(data);

  return (
    <nav className="section-nav" aria-label={t.views.edit}>
      <div className="progress-card">
        <div className="progress-head">
          <span>{t.status.complete}</span>
          <strong>{pct}%</strong>
        </div>
        <div className="progress-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t.status.complete}>
          <span style={{ width: `${pct}%` }} />
        </div>
      </div>
      <ul>
        {SECTION_ORDER.map((s) => (
          <li key={s}>
            <a
              href={`#sec-${s}`}
              className={(status[s] ? 'is-done' : '') + (s === active ? ' is-active' : '')}
              aria-current={s === active ? 'true' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onSelect(s);
              }}
            >
              <Icon name={status[s] ? 'check' : SECTION_ICONS[s]} size={16} />
              <span>{t.sections[s]}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
