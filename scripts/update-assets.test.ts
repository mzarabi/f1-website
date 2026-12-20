import { describe, expect, it } from 'vitest';
import { driverCode } from './update-assets';

const code = (givenName: string, familyName: string) =>
  driverCode({ driverId: '', givenName, familyName });

describe('driverCode', () => {
  it('matches Formula1.com, ignoring spaces and accents', () => {
    expect(code('Andrea Kimi', 'Antonelli')).toBe('andant');
    expect(code('Sergio', 'Pérez')).toBe('serper');
    expect(code('Nico', 'Hülkenberg')).toBe('nichul');
  });
});
