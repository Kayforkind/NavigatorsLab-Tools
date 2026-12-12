import { describe, expect, it } from 'vitest';
import { getChainTargetsForFile, CHAIN_DB_NAME } from './localChain';
import { filterLauncherEntries } from './studioBar';

describe('localChain and studioBar launcher', () => {
  it('routes PDF outputs from tools into PDF Studio redaction and metadata checker', () => {
    const targets = getChainTargetsForFile('invoice-2026.pdf', 'application/pdf', 'invoice');
    expect(targets.map((t) => t.id)).toEqual(['pdf-studio', 'metadata', 'pdfpages']);
    expect(targets[0].href).toContain('/pdf-studio/?handoff=1');
  });

  it('excludes current tool when chaining images from exif', () => {
    const targets = getChainTargetsForFile('photo-clean.jpg', 'image/jpeg', 'exif');
    expect(targets.map((t) => t.id)).not.toContain('exif');
    expect(targets.map((t) => t.id)).toEqual(['shrink', 'ocr', 'pdf-studio']);
  });

  it('uses shared same-origin IndexedDB database name', () => {
    expect(CHAIN_DB_NAME).toBe('navigatorslab_local_chain_v1');
  });

  it('filters global launcher across tools, PDF Studio, and Daily Challenge', () => {
    expect(filterLauncherEntries('exif gps').length).toBeGreaterThan(0);
    expect(filterLauncherEntries('challenge brier').some((e) => e.href.includes('/challenge'))).toBe(true);
  });
});
