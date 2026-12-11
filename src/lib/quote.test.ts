import { describe, expect, it } from 'vitest';
import { cities, findCity, type City } from '../data/cities';
import { quoteErrorMessages } from '../data/content';
import type { CargoType } from '../data/pricing';
import {
  computeQuote,
  estimateDistanceKm,
  haversineKm,
  pickVehicle,
  quoteErrorCodes,
  type Quote,
  type QuoteInput,
} from './quote';

const city = (id: string): City => {
  const found = findCity(id);
  if (!found) throw new Error(`Unknown city ${id}`);
  return found;
};

const baseInput: QuoteInput = {
  fromId: 'cotonou',
  toId: 'parakou',
  weightKg: 2000,
  cargo: 'general',
  express: false,
};

const quoteFor = (overrides: Partial<QuoteInput> = {}): Quote => {
  const result = computeQuote({ ...baseInput, ...overrides });
  if (!result.ok) throw new Error(`Unexpected error ${result.error}`);
  return result.quote;
};

const errorFor = (overrides: Partial<QuoteInput>): string | undefined => {
  const result = computeQuote({ ...baseInput, ...overrides });
  return result.ok ? undefined : result.error;
};

describe('estimateDistanceKm', () => {
  it('applies the road factor and rounds to 5 km', () => {
    expect(haversineKm(city('cotonou'), city('parakou'))).toBeCloseTo(331.06, 1);
    expect(estimateDistanceKm(city('cotonou'), city('parakou'))).toBe(415);
    expect(estimateDistanceKm(city('cotonou'), city('lome'))).toBe(170);
    expect(estimateDistanceKm(city('cotonou'), city('lagos'))).toBe(135);
  });

  it('is symmetric and always a multiple of 5', () => {
    for (const a of cities) {
      for (const b of cities) {
        const distance = estimateDistanceKm(a, b);
        expect(distance % 5).toBe(0);
        expect(estimateDistanceKm(b, a)).toBe(distance);
      }
    }
  });
});

describe('pickVehicle', () => {
  it.each([
    [1, 'van'],
    [1500, 'van'],
    [1501, 'truck-5t'],
    [5000, 'truck-5t'],
    [10000, 'truck-10t'],
    [30000, 'semi'],
  ])('%i kg -> %s', (weight, expected) => {
    expect(pickVehicle(weight)?.id).toBe(expected);
  });

  it('returns undefined above 30 000 kg', () => {
    expect(pickVehicle(30001)).toBeUndefined();
  });
});

describe('computeQuote', () => {
  it('matches the acceptance case Cotonou -> Parakou, 2 000 kg', () => {
    const quote = quoteFor();
    expect(quote.vehicle.id).toBe('truck-5t');
    expect(quote.distanceKm).toBe(415);
    expect(quote.total).toBe(274_000);
  });

  it('applies express, cargo and combined coefficients', () => {
    expect(quoteFor({ express: true }).total).toBe(342_500);
    expect(quoteFor({ cargo: 'fragile' }).total).toBe(315_500);
    expect(quoteFor({ cargo: 'fragile', express: true }).total).toBe(394_000);
    expect(quoteFor({ cargo: 'refrigerated' }).total).toBe(356_500);
  });

  it('adds the border fee when one city is outside Benin', () => {
    const lome = quoteFor({ toId: 'lome' });
    expect(lome.total).toBe(162_000);
    expect(lome.lines.find((line) => line.label === 'Frais de frontière')?.amount).toBe(35_000);

    const lagos = quoteFor({ fromId: 'lagos', toId: 'cotonou', weightKg: 1000 });
    expect(lagos.vehicle.id).toBe('van');
    expect(lagos.total).toBe(92_500);
  });

  it('has no border fee inside Benin', () => {
    expect(quoteFor().lines.some((line) => line.label === 'Frais de frontière')).toBe(false);
  });

  it.each<[Partial<QuoteInput>, string]>([
    [{ toId: 'cotonou' }, 'same-city'],
    [{ weightKg: Number.NaN }, 'weight-missing'],
    [{ weightKg: 0 }, 'weight-not-positive'],
    [{ weightKg: -5 }, 'weight-not-positive'],
    [{ weightKg: 30001 }, 'weight-too-heavy'],
    [{ fromId: 'lome', toId: 'lagos' }, 'foreign-route'],
    [{ fromId: 'paris' }, 'unknown-city'],
    [{ toId: '' }, 'unknown-city'],
  ])('rejects %o with %s', (overrides, expected) => {
    expect(errorFor(overrides)).toBe(expected);
  });

  const cargos: CargoType[] = ['general', 'fragile', 'refrigerated'];
  const cases: QuoteInput[] = [];
  for (const [fromId, toId] of [
    ['cotonou', 'parakou'],
    ['malanville', 'lome'],
    ['lagos', 'ouidah'],
    ['cotonou', 'abomey-calavi'],
  ] as const) {
    for (const weightKg of [1, 1499.5, 4200, 9999, 30000]) {
      for (const cargo of cargos) {
        for (const express of [false, true]) cases.push({ fromId, toId, weightKg, cargo, express });
      }
    }
  }

  it('keeps line items consistent with the total', () => {
    for (const input of cases) {
      const result = computeQuote(input);
      if (!result.ok) throw new Error(`Unexpected error ${result.error}`);
      const { lines, total } = result.quote;
      expect(lines.reduce((sum, line) => sum + line.amount, 0)).toBe(total);
      expect(total % 500).toBe(0);
      expect(Number.isNaN(total)).toBe(false);
      for (const line of lines) {
        expect(line.amount).not.toBe(0);
        expect(Number.isInteger(line.amount)).toBe(true);
      }
    }
  });
});

describe('quoteErrorMessages', () => {
  it('has a message for every error code', () => {
    for (const code of quoteErrorCodes) expect(quoteErrorMessages[code].length).toBeGreaterThan(0);
  });
});
