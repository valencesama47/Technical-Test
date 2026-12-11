export type CountryCode = 'BJ' | 'TG' | 'NG';

export interface City {
  id: string;
  name: string;
  country: CountryCode;
  lat: number;
  lon: number;
}

export const HOME_COUNTRY: CountryCode = 'BJ';

export const cities: readonly City[] = [
  { id: 'cotonou', name: 'Cotonou', country: 'BJ', lat: 6.37, lon: 2.42 },
  { id: 'abomey-calavi', name: 'Abomey-Calavi', country: 'BJ', lat: 6.45, lon: 2.36 },
  { id: 'porto-novo', name: 'Porto-Novo', country: 'BJ', lat: 6.5, lon: 2.6 },
  { id: 'ouidah', name: 'Ouidah', country: 'BJ', lat: 6.36, lon: 2.09 },
  { id: 'lokossa', name: 'Lokossa', country: 'BJ', lat: 6.64, lon: 1.72 },
  { id: 'bohicon', name: 'Bohicon', country: 'BJ', lat: 7.18, lon: 2.07 },
  { id: 'dassa-zoume', name: 'Dassa-Zoumè', country: 'BJ', lat: 7.75, lon: 2.18 },
  { id: 'parakou', name: 'Parakou', country: 'BJ', lat: 9.34, lon: 2.63 },
  { id: 'djougou', name: 'Djougou', country: 'BJ', lat: 9.71, lon: 1.67 },
  { id: 'natitingou', name: 'Natitingou', country: 'BJ', lat: 10.3, lon: 1.38 },
  { id: 'kandi', name: 'Kandi', country: 'BJ', lat: 11.13, lon: 2.94 },
  { id: 'malanville', name: 'Malanville', country: 'BJ', lat: 11.87, lon: 3.39 },
  { id: 'lome', name: 'Lomé (Togo)', country: 'TG', lat: 6.13, lon: 1.22 },
  { id: 'lagos', name: 'Lagos (Nigeria)', country: 'NG', lat: 6.52, lon: 3.38 },
];

export function findCity(id: string): City | undefined {
  return cities.find((city) => city.id === id);
}
