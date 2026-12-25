import type { CVData, CVSettings, Palette } from '../types';

const BASE = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '');

export const serverExport = BASE !== '';

export type ExportFormat = 'pdf' | 'word';

export async function generateFile(
  format: ExportFormat,
  payload: { data: CVData; palette: Palette; settings: CVSettings },
  signal?: AbortSignal
): Promise<Blob> {
  const res = await fetch(`${BASE}/generate/${format}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.blob();
}

export async function isBackendUp(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/health`, { signal: AbortSignal.timeout(2500) });
    return res.ok;
  } catch {
    return false;
  }
}
