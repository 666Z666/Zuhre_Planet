import { isLaunchCity, LAUNCH_CITY_NAME, resolveLaunchDistrict } from '@/data/launchRegion';
import { MIN_AGE } from './listing';

export interface ValidatedEscortRegistrationProfile {
  age: number;
  city: typeof LAUNCH_CITY_NAME;
  district: string;
}

/** Age is a user assertion, not identity or age verification; visibility remains hidden pending moderation. */
export function validateEscortRegistrationProfile(value: unknown): ValidatedEscortRegistrationProfile | null {
  if (!value || typeof value !== 'object') return null;

  const profile = value as { age?: unknown; city?: unknown; district?: unknown };
  const district = resolveLaunchDistrict(profile.district);
  if (
    typeof profile.age !== 'number' ||
    !Number.isInteger(profile.age) ||
    profile.age < MIN_AGE ||
    profile.age > 120 ||
    !isLaunchCity(profile.city) ||
    !district
  ) {
    return null;
  }

  return { age: profile.age, city: LAUNCH_CITY_NAME, district: district.name };
}
