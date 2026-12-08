import { getDistrictsByCity, TURKEY_LOCATIONS } from '@/data/locations';
import { LAUNCH_CITY_SLUG, LAUNCH_DISTRICTS } from '@/data/launchRegion';

export const REGIONAL_CITY_SLUGS = [LAUNCH_CITY_SLUG] as const;
export type RegionalCitySlug = (typeof REGIONAL_CITY_SLUGS)[number];

const normalizeSlug = (value: string) => value.trim().toLocaleLowerCase('tr-TR');

export const isRegionalCitySlug = (value: string): value is RegionalCitySlug =>
  (REGIONAL_CITY_SLUGS as readonly string[]).includes(normalizeSlug(value));

export const getRegionalCities = () =>
  REGIONAL_CITY_SLUGS.flatMap((slug) => {
    const city = TURKEY_LOCATIONS.find((candidate) => candidate.slug === slug);
    return city ? [city] : [];
  });

export const getRegionalCity = (slug?: string | null) => {
  if (!slug) return undefined;
  const normalized = normalizeSlug(slug);
  if (!isRegionalCitySlug(normalized)) return undefined;
  return TURKEY_LOCATIONS.find((city) => city.slug === normalized);
};

export const getRegionalDistricts = (citySlug: string) => {
  const normalized = normalizeSlug(citySlug);
  if (!isRegionalCitySlug(normalized)) return [];

  const allowedDistrictSlugs = new Set<string>(LAUNCH_DISTRICTS.map(({ slug }) => slug));
  return getDistrictsByCity(normalized)
    .filter((district) => allowedDistrictSlugs.has(district.slug))
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, 'tr-TR'));
};
