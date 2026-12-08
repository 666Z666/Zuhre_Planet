import { describe, expect, it } from 'vitest';
import { getDistrictsByCity, TURKEY_LOCATIONS } from '@/data/locations';
import { LAUNCH_CITY_SLUG, LAUNCH_DISTRICTS, LAUNCH_DISTRICT_NAMES, isLaunchLocation, resolveLaunchDistrict } from '@/data/launchRegion';
import { getRegionalCities, getRegionalCity, getRegionalDistricts, REGIONAL_CITY_SLUGS } from '@/data/regionalDirectory';

describe('Anadolu Yakası first-launch directory', () => {
  it('exposes Istanbul as the only pilot city', () => {
    expect(REGIONAL_CITY_SLUGS).toEqual(['istanbul']);
    expect(getRegionalCities().map((city) => city.slug)).toEqual(['istanbul']);
    expect(getRegionalCity('İSTANBUL')?.name).toBe('İstanbul');
    expect(getRegionalCity('sakarya')).toBeUndefined();
    expect(getRegionalDistricts('sakarya')).toEqual([]);
  });

  it('matches exactly the 14 official districts and canonical entries in the location dictionary', () => {
    const districts = getRegionalDistricts(LAUNCH_CITY_SLUG);
    const sourceDistricts = getDistrictsByCity(LAUNCH_CITY_SLUG);
    expect(districts).toHaveLength(14);
    expect(districts.map(({ slug, name }) => ({ slug, name }))).toEqual(
      LAUNCH_DISTRICTS.map(({ slug, name }) => ({ slug, name })),
    );
    expect(districts.every((district) => sourceDistricts.some((source) => source.id === district.id))).toBe(true);
    expect(LAUNCH_DISTRICT_NAMES).toEqual(LAUNCH_DISTRICTS.map(({ name }) => name));
    expect(TURKEY_LOCATIONS.find((city) => city.slug === LAUNCH_CITY_SLUG)?.name).toBe('İstanbul');
  });

  it('resolves only supported city/district locations and never includes the European side', () => {
    expect(isLaunchLocation('İstanbul', 'Kadıköy')).toBe(true);
    expect(isLaunchLocation('istanbul', 'kadikoy')).toBe(true);
    expect(isLaunchLocation('İstanbul', 'Şişli')).toBe(false);
    expect(isLaunchLocation('Ankara', 'Çankaya')).toBe(false);
    expect(resolveLaunchDistrict('Beylikdüzü')).toBeUndefined();
    expect(resolveLaunchDistrict('taksim')).toBeUndefined();
  });
});
