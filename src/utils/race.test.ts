import { describe, expect, it } from 'vitest';
import type { Race } from '../types/f1';
import { formatCountdown, formatDateRange, toDate } from './date';
import { formatResultTime, getRaceStatus, getSessions } from './race';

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

  it('formats a weekend, within and across months', () => {
    const on = (date: string) => ({ date });
    expect(formatDateRange(on('2026-03-06'), on('2026-03-08'))).toBe(
      'Mar 6 – 8'
    );
    expect(formatDateRange(on('2026-07-31'), on('2026-08-02'))).toBe(
      'Jul 31 – Aug 2'
    );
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

  it('shows lapped cars as lapped, not their misleading time', () => {
    const Time = { time: '+11.673' };
    expect(formatResultTime({ status: 'Lapped', Time })).toBe('Lapped');
    expect(formatResultTime({ status: 'Finished', Time })).toBe('+11.673');
    expect(formatResultTime({ status: 'Retired' })).toBe('Retired');
  });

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
