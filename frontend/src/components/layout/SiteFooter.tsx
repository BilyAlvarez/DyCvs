import { useLang } from '../../i18n/LanguageContext';

const REPO = 'https://github.com/BilyAlvarez/DynamicCVs';

export default function SiteFooter({ compact = false }: { compact?: boolean }) {
  const { t } = useLang();

  return (
    <footer className={'site-footer' + (compact ? ' is-compact' : '')}>
      <span className="site-footer-privacy" title={t.footer}>
        <i className="bi bi-shield-lock" aria-hidden="true" />
        <span className="site-footer-text">{t.footer}</span>
      </span>
      {!compact && (
        <>
          <a href={REPO} aria-label={t.footerSource} target="_blank" rel="noopener noreferrer">
            <i className="bi bi-github" aria-hidden="true" />
            <span className="site-footer-label">{t.footerSource}</span>
          </a>
          <span className="site-footer-copy">© {new Date().getFullYear()} {t.appName}</span>
        </>
      )}
    </footer>
  );
}
