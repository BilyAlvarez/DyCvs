import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import Icon from '../ui/Icon';

const PAGE_WIDTH = 794;

export default function PreviewPane({ children }: { children: ReactNode }) {
  const { t } = useLang();
  const frame = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);
  const [zoom, setZoom] = useState<number | null>(null);
  const [height, setHeight] = useState(1123);

  useEffect(() => {
    const el = frame.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width - 32;
      setFit(Math.max(0.3, Math.min(1.2, w / PAGE_WIDTH)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = page.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = zoom ?? fit;
  const step = (d: number) => setZoom(Math.max(0.3, Math.min(2, Math.round((scale + d) * 10) / 10)));

  return (
    <div className="preview-pane">
      <div className="preview-toolbar">
        <button type="button" className="icon-btn" onClick={() => step(-0.1)} aria-label={t.actions.zoomOut} title={t.actions.zoomOut}>
          <Icon name="minus" size={16} />
        </button>
        <output className="preview-zoom" aria-live="polite">
          {Math.round(scale * 100)}%
        </output>
        <button type="button" className="icon-btn" onClick={() => step(0.1)} aria-label={t.actions.zoomIn} title={t.actions.zoomIn}>
          <Icon name="plus" size={16} />
        </button>
        <button type="button" className="icon-btn" onClick={() => setZoom(null)} aria-label={t.actions.fit} title={t.actions.fit} aria-pressed={zoom === null}>
          <Icon name="maximize" size={16} />
        </button>
      </div>
      <div className="preview-frame" ref={frame}>
        <div className="preview-sizer" style={{ width: PAGE_WIDTH * scale, height: height * scale }}>
          <div className="preview-page" ref={page} style={{ transform: `scale(${scale})` }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
