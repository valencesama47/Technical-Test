export type VehicleId = 'van' | 'truck-5t' | 'truck-10t' | 'semi';

export interface Vehicle {
  id: VehicleId;
  name: string;
  maxLoadKg: number;
  pickupFee: number;
  ratePerKm: number;
}

// Sorted by capacity: pickVehicle relies on this order.
export const vehicles: readonly Vehicle[] = [
  { id: 'van', name: 'Fourgonnette', maxLoadKg: 1_500, pickupFee: 10_000, ratePerKm: 350 },
  { id: 'truck-5t', name: 'Camion 5 t', maxLoadKg: 5_000, pickupFee: 25_000, ratePerKm: 600 },
  { id: 'truck-10t', name: 'Camion 10 t', maxLoadKg: 10_000, pickupFee: 45_000, ratePerKm: 900 },
  { id: 'semi', name: 'Semi-remorque', maxLoadKg: 30_000, pickupFee: 90_000, ratePerKm: 1_500 },
];

export type CargoType = 'general' | 'fragile' | 'refrigerated';

export const cargoCoefficients: Record<CargoType, number> = {
  general: 1,
  fragile: 1.15,
  refrigerated: 1.3,
};

export const cargoLabels: Record<CargoType, string> = {
  general: 'Marchandise générale',
  fragile: 'Fragile',
  refrigerated: 'Frigorifique',
};

export const EXPRESS_COEFFICIENT = 1.25;
export const BORDER_FEE = 35_000;
export const ROAD_FACTOR = 1.25;
export const DISTANCE_STEP_KM = 5;
export const PRICE_STEP = 500;
