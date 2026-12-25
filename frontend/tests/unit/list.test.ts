import { describe, it, expect } from 'vitest';
import { move, removeAt, updateAt } from '../../src/utils/list';

describe('list', () => {
  it('mueve elementos', () => {
    expect(move([1, 2, 3], 0, 2)).toEqual([2, 3, 1]);
    expect(move([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
  });

  it('actualiza y elimina sin mutar', () => {
    const base = [1, 2, 3];
    expect(updateAt(base, 1, 9)).toEqual([1, 9, 3]);
    expect(removeAt(base, 0)).toEqual([2, 3]);
    expect(base).toEqual([1, 2, 3]);
  });
});
