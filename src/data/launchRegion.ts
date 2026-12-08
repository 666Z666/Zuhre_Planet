export const LAUNCH_CITY_NAME = 'İstanbul';
export const LAUNCH_CITY_SLUG = 'istanbul';

export const LAUNCH_DISTRICTS = [
  { name: 'Adalar', slug: 'adalar' },
  { name: 'Ataşehir', slug: 'atasehir' },
  { name: 'Beykoz', slug: 'beykoz' },
  { name: 'Çekmeköy', slug: 'cekmekoy' },
  { name: 'Kadıköy', slug: 'kadikoy' },
  { name: 'Kartal', slug: 'kartal' },
  { name: 'Maltepe', slug: 'maltepe' },
  { name: 'Pendik', slug: 'pendik' },
  { name: 'Sancaktepe', slug: 'sancaktepe' },
  { name: 'Sultanbeyli', slug: 'sultanbeyli' },
  { name: 'Şile', slug: 'sile' },
  { name: 'Tuzla', slug: 'tuzla' },
  { name: 'Ümraniye', slug: 'umraniye' },
  { name: 'Üsküdar', slug: 'uskudar' },
] as const;

export type LaunchDistrict = (typeof LAUNCH_DISTRICTS)[number];
export const LAUNCH_DISTRICT_NAMES = LAUNCH_DISTRICTS.map(({ name }) => name);

const normalizeName = (value: string) => value.trim().toLocaleLowerCase('tr-TR');

export function isLaunchCity(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  return normalizeName(value) === normalizeName(LAUNCH_CITY_NAME) || normalizeName(value) === LAUNCH_CITY_SLUG;
}

export function resolveLaunchDistrict(value: unknown): LaunchDistrict | undefined {
  if (typeof value !== 'string') return undefined;
  const normalized = normalizeName(value);
  return LAUNCH_DISTRICTS.find(
    (district) => normalized === normalizeName(district.name) || normalized === district.slug,
  );
}

export function isLaunchLocation(city: unknown, district: unknown): boolean {
  return isLaunchCity(city) && resolveLaunchDistrict(district) !== undefined;
}
