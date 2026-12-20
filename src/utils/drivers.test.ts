import { describe, expect, it } from 'vitest';
import type { ConstructorStanding, DriverStanding } from '../types/f1';
import { groupByTeam } from './drivers';

const team = (constructorId: string, points: string) =>
  ({ points, Constructor: { constructorId } }) as ConstructorStanding;

const driver = (constructorId: string, points: string) =>
  ({ points, Constructors: [{ constructorId }] }) as DriverStanding;

describe('groupByTeam', () => {
  it('keeps the team standings order, whatever the drivers add up to', () => {
    const groups = groupByTeam(
      [team('red_bull', '485'), team('mclaren', '484')],
      [driver('mclaren', '284'), driver('red_bull', '341')]
    );

    expect(groups.map((g) => [g.team.constructorId, g.points])).toEqual([
      ['red_bull', '485'],
      ['mclaren', '484'],
    ]);
    expect(groups[0].drivers).toHaveLength(1);
  });
});
