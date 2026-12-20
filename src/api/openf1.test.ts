import { describe, expect, it } from 'vitest';
import { findSession, pickHeadshot } from './openf1';

describe('OpenF1 matching', () => {
  const sessions = [
    { session_key: 1, date_start: '2026-03-08T04:00:00+00:00' },
    { session_key: 2, date_start: '2026-03-15T07:00:00+00:00' },
  ];

  it('matches a session by its start time', () => {
    const start = new Date('2026-03-15T07:00:00Z');
    expect(findSession(sessions, start)?.session_key).toBe(2);
    expect(findSession(sessions, new Date('2026-04-01'))).toBeUndefined();
  });

  it('picks the newest large photo of the right driver', () => {
    const drivers = [
      { last_name: 'Hulkenberg', headshot_url: 'a/1col/x.png' },
      { last_name: 'Hulkenberg', headshot_url: 'b/1col/x.png' },
      { last_name: 'Hulkenberg', headshot_url: null },
      { last_name: 'Other', headshot_url: 'c/1col/x.png' },
    ];
    expect(pickHeadshot(drivers, 'Hülkenberg')).toBe('b/4col/x.png');
    expect(pickHeadshot(drivers, 'Camara')).toBeNull();
  });
});
