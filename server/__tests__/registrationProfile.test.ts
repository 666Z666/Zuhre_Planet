import { describe, expect, it } from 'vitest';
import { LAUNCH_DISTRICTS } from '@/data/launchRegion';
import { validateEscortRegistrationProfile } from '../lib/registrationProfile';

describe('escort registration launch-region validation', () => {
  it.each(LAUNCH_DISTRICTS)('accepts canonical location for $name and normalizes the saved district name', (district) => {
    expect(validateEscortRegistrationProfile({ age: 24, city: 'İstanbul', district: district.slug })).toEqual({
      age: 24,
      city: 'İstanbul',
      district: district.name,
    });
  });

  it.each([
    { age: 17, city: 'İstanbul', district: 'kadikoy' },
    { age: 18.5, city: 'İstanbul', district: 'kadikoy' },
    { age: 25, city: 'İstanbul', district: 'sisli' },
    { age: 25, city: 'Ankara', district: 'kadikoy' },
    { age: 25, city: 'İstanbul', district: 'taksim' },
    { age: '25', city: 'İstanbul', district: 'kadikoy' },
    null,
  ])('rejects unsupported or invalid profile input: %s', (profile) => {
    expect(validateEscortRegistrationProfile(profile)).toBeNull();
  });
});
