import { describe, it, expect } from 'vitest';
import { completeness, sectionStatus } from '../../src/utils/completeness';
import { emptyCV } from '../../src/data';
import { sampleCV } from '../../src/sample';

describe('completeness', () => {
  it('an empty CV is at 0 %', () => {
    expect(completeness(emptyCV())).toBe(0);
  });

  it('the sample is complete', () => {
    expect(completeness(sampleCV('es'))).toBe(100);
  });

  it('requires a valid email in personal details', () => {
    const cv = sampleCV('es');
    cv.personal.email = 'not-an-email';
    expect(sectionStatus(cv).personal).toBe(false);
  });
});
