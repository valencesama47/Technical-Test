import { describe, expect, it } from 'vitest';
import { formatFcfa, formatKm } from './format';

// Intl uses narrow no-break spaces as thousand separators.
const normalise = (value: string): string => value.replace(/[  ]/g, ' ');

describe('formatFcfa', () => {
  it('groups thousands with spaces', () => {
    expect(normalise(formatFcfa(274000))).toBe('274 000 FCFA');
  });

  it('formats small amounts without separator', () => {
    expect(normalise(formatFcfa(500))).toBe('500 FCFA');
  });

  it('formats millions', () => {
    expect(normalise(formatFcfa(1234500))).toBe('1 234 500 FCFA');
  });
});

describe('formatKm', () => {
  it('formats a distance', () => {
    expect(normalise(formatKm(1415))).toBe('1 415 km');
  });
});
