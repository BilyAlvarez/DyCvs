import { describe, it, expect } from 'vitest';
import { completeness, sectionStatus } from '../../src/utils/completeness';
import { emptyCV } from '../../src/data';
import { sampleCV } from '../../src/sample';

describe('completeness', () => {
  it('un CV vacío está al 0 %', () => {
    expect(completeness(emptyCV())).toBe(0);
  });

  it('el ejemplo está completo', () => {
    expect(completeness(sampleCV('es'))).toBe(100);
  });

  it('exige un correo válido en datos personales', () => {
    const cv = sampleCV('es');
    cv.datosPersonales.correo = 'no-es-correo';
    expect(sectionStatus(cv).personal).toBe(false);
  });
});
