import { describe, expect, it } from 'vitest';
import type { Race } from '../types/f1';
import { formatCountdown, getAge, toDate } from './date';
import { getRaceStatus, getSessions } from './race';

const race = (round: string, date: string): Race => ({
  season: '2026',
  round,
  date,
  time: '13:00:00Z',
  raceName: `Round ${round}`,
  Circuit: {
    circuitId: 'x',
    circuitName: 'X',
    Location: { locality: 'X', country: 'X' },
  },
});

const now = new Date('2026-06-10T12:00:00Z');

describe('dates', () => {
  it('parses a session without a time', () => {
    expect(Number.isNaN(toDate({ date: '2026-03-08' }).getTime())).toBe(false);
    expect(toDate({ date: '2026-03-08' }).getDate()).toBe(8);
  });

  it('counts age from the birthday, not the calendar year', () => {
    expect(getAge('2000-06-11', now)).toBe(25);
    expect(getAge('2000-06-10', now)).toBe(26);
  });

  it('formats a countdown', () => {
    expect(
      formatCountdown({ date: '2026-06-12', time: '12:00:00Z' }, now)
    ).toBe('In 2 days');
  });
});

describe('races', () => {
  const races = [
    race('1', '2026-06-01'),
    race('2', '2026-06-14'),
    race('3', '2026-06-21'),
  ];

  it('classifies past, next and future rounds', () => {
    expect(races.map((r) => getRaceStatus(r, races, now))).toEqual([
      'past',
      'next',
      'future',
    ]);
  });

  it('orders sessions chronologically and skips missing ones', () => {
    const sessions = getSessions({
      ...races[1],
      Qualifying: { date: '2026-06-13', time: '14:00:00Z' },
      FirstPractice: { date: '2026-06-12', time: '11:00:00Z' },
    });
    expect(sessions.map((s) => s.key)).toEqual(['fp1', 'qualifying', 'race']);
  });
});
