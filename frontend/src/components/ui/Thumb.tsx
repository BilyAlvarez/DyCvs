import { useEffect, useRef, useState, type ReactNode } from 'react';

export default function Thumb({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / 794));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="thumb-frame" ref={ref} aria-hidden="true">
      <div className="thumb-page" style={{ transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}
