// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { DRAFTS_KEY, createDraft, draftTitle, loadDrafts, saveDrafts } from '../../src/utils/drafts';

describe('drafts', () => {
  beforeEach(() => localStorage.clear());

  it('creates a new store with an empty draft', () => {
    const store = loadDrafts();
    expect(store.drafts.length).toBe(1);
    expect(store.currentId).toBe(store.drafts[0].id);
  });

  it('migrates the previous format to a draft', () => {
    localStorage.setItem('dynamiccvs_state', JSON.stringify({ data: { personal: { name: 'Name 1' } }, settings: { template: 'unknown' } }));
    const store = loadDrafts();
    expect(store.drafts[0].data.personal.name).toBe('Name 1');
    expect(store.drafts[0].settings.template).toBe('modern');
    expect(store.drafts[0].settings.mode).toBe('form');
  });

  it('saves and restores several drafts', () => {
    const a = createDraft();
    const b = createDraft();
    b.data.personal.name = 'Name 2';
    expect(saveDrafts({ version: 3, currentId: b.id, drafts: [a, b] })).toBe(true);
    expect(localStorage.getItem('dynamiccvs_state')).toBeNull();
    const store = loadDrafts();
    expect(store.drafts.length).toBe(2);
    expect(store.currentId).toBe(b.id);
    expect(draftTitle(store.drafts[1])).toBe('Name 2');
  });

  it('tolerates corrupt data', () => {
    localStorage.setItem(DRAFTS_KEY, '{roto');
    expect(loadDrafts().drafts.length).toBe(1);
  });
});
