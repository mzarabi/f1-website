import { describe, expect, it } from 'vitest';
import type {
  QualifyingRace,
  RaceWithResults,
  Result,
  SprintRace,
} from '../types/f1';
import {
  byDriver,
  byTeam,
  cumulativePoints,
  getStats,
  headToHead,
  mergeRounds,
} from './season';

const result = (
  driverId: string,
  position: number,
  points: number,
  extra: Partial<Result> = {},
  team = 't'
): Result => ({
  position: String(position),
  positionText: String(position),
  points: String(points),
  grid: String(position),
  status: 'Finished',
  Driver: {
    driverId,
    givenName: driverId,
    familyName: driverId,
    dateOfBirth: '2000-01-01',
    nationality: 'x',
  },
  Constructor: { constructorId: team, name: team, nationality: 'x' },
  ...extra,
});

const race = (round: string, Results: Result[]) =>
  ({ round, Results }) as RaceWithResults;

// Round 2 arrives in two halves, as it does across API pages.
const rounds = mergeRounds(
  [
    race('1', [result('a', 1, 25), result('b', 2, 18)]),
    race('2', [result('b', 1, 25, { grid: '0' })]),
    race('2', [result('a', 5, 10, { positionText: 'R' })]),
  ],
  [{ round: '2', SprintResults: [result('a', 1, 8)] } as SprintRace]
);

describe('season derivations', () => {
  it('merges a race split across pages', () => {
    expect(rounds).toHaveLength(2);
    expect(rounds[1].Results).toHaveLength(2);
  });

  it('accumulates race and sprint points', () => {
    expect(cumulativePoints(rounds, byDriver('a'))).toEqual([25, 43]);
    expect(cumulativePoints(rounds, byTeam('t'))).toEqual([43, 86]);
  });

  it('ignores retirements in finishing stats', () => {
    expect(getStats(rounds, byDriver('a'))).toEqual({
      wins: 1,
      podiums: 1,
      poleStarts: 1,
      best: 1,
      notClassified: 1,
    });
  });

  it('compares teammates in races, qualifying and points', () => {
    const qualy = (round: string, position: number, id: string) =>
      ({
        round,
        QualifyingResults: [result(id, position, 0)],
      }) as unknown as QualifyingRace;

    // Each round arrives one driver at a time, as if split across pages.
    const qualifying = [
      qualy('1', 1, 'b'),
      qualy('1', 2, 'a'),
      qualy('2', 1, 'a'),
      qualy('2', 2, 'b'),
    ];

    expect(headToHead(rounds, 'a', qualifying)[0]).toMatchObject({
      races: 2,
      race: [1, 0],
      qualifying: [1, 1],
      points: [43, 43],
    });
  });
});
