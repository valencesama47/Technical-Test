import { HOME_COUNTRY, findCity, type City } from '../data/cities';
import { quoteLineLabels } from '../data/content';
import {
  BORDER_FEE,
  DISTANCE_STEP_KM,
  EXPRESS_COEFFICIENT,
  PRICE_STEP,
  ROAD_FACTOR,
  cargoCoefficients,
  vehicles,
  type CargoType,
  type Vehicle,
} from '../data/pricing';
import { formatFcfa, formatKm } from './format';

export interface QuoteInput {
  fromId: string;
  toId: string;
  weightKg: number;
  cargo: CargoType;
  express: boolean;
}

export type QuoteErrorCode =
  | 'unknown-city'
  | 'same-city'
  | 'weight-missing'
  | 'weight-not-positive'
  | 'weight-too-heavy'
  | 'foreign-route';

export const quoteErrorCodes: readonly QuoteErrorCode[] = [
  'unknown-city',
  'same-city',
  'weight-missing',
  'weight-not-positive',
  'weight-too-heavy',
  'foreign-route',
];

export interface QuoteLine {
  label: string;
  amount: number;
}

export interface Quote {
  from: City;
  to: City;
  distanceKm: number;
  vehicle: Vehicle;
  lines: QuoteLine[];
  total: number;
}

export type QuoteResult = { ok: true; quote: Quote } | { ok: false; error: QuoteErrorCode };

const EARTH_RADIUS_KM = 6371;

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

export function haversineKm(a: City, b: City): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLon = toRadians(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export function estimateDistanceKm(a: City, b: City): number {
  return Math.round((haversineKm(a, b) * ROAD_FACTOR) / DISTANCE_STEP_KM) * DISTANCE_STEP_KM;
}

export function pickVehicle(weightKg: number): Vehicle | undefined {
  return vehicles.find((vehicle) => weightKg <= vehicle.maxLoadKg);
}

const ceilToPriceStep = (amount: number): number => Math.ceil(amount / PRICE_STEP) * PRICE_STEP;

function validate(input: QuoteInput): QuoteErrorCode | { from: City; to: City; vehicle: Vehicle } {
  const from = findCity(input.fromId);
  const to = findCity(input.toId);
  if (!from || !to) return 'unknown-city';
  if (from.id === to.id) return 'same-city';
  if (from.country !== HOME_COUNTRY && to.country !== HOME_COUNTRY) return 'foreign-route';
  if (!Number.isFinite(input.weightKg)) return 'weight-missing';
  if (input.weightKg <= 0) return 'weight-not-positive';
  const vehicle = pickVehicle(input.weightKg);
  if (!vehicle) return 'weight-too-heavy';
  return { from, to, vehicle };
}

export function computeQuote(input: QuoteInput): QuoteResult {
  const checked = validate(input);
  if (typeof checked === 'string') return { ok: false, error: checked };

  const { from, to, vehicle } = checked;
  const distanceKm = estimateDistanceKm(from, to);
  const distanceCost = distanceKm * vehicle.ratePerKm;
  // Each step is rounded to an integer so the displayed lines always add up to the total.
  const transport = vehicle.pickupFee + distanceCost;
  const afterCargo = Math.round(transport * cargoCoefficients[input.cargo]);
  const afterExpress = Math.round(afterCargo * (input.express ? EXPRESS_COEFFICIENT : 1));
  const borderFee = from.country !== HOME_COUNTRY || to.country !== HOME_COUNTRY ? BORDER_FEE : 0;
  const total = ceilToPriceStep(afterExpress + borderFee);

  const lines: QuoteLine[] = [
    { label: quoteLineLabels.pickup, amount: vehicle.pickupFee },
    {
      label: `${quoteLineLabels.distance} (${formatKm(distanceKm)} × ${formatFcfa(vehicle.ratePerKm)})`,
      amount: distanceCost,
    },
    { label: quoteLineLabels.cargo, amount: afterCargo - transport },
    { label: quoteLineLabels.express, amount: afterExpress - afterCargo },
    { label: quoteLineLabels.border, amount: borderFee },
    { label: quoteLineLabels.rounding, amount: total - afterExpress - borderFee },
  ].filter((line) => line.amount !== 0);

  return { ok: true, quote: { from, to, distanceKm, vehicle, lines, total } };
}
