import type { ConstructorStanding, DriverStanding } from '../types/f1';

/**
 * Each team with its drivers, in championship order. The order and points come
 * from the team standings: adding up the drivers' points goes wrong once one of
 * them has switched teams mid-season.
 */
export const groupByTeam = (
  teams: ConstructorStanding[],
  drivers: DriverStanding[]
) =>
  teams.map((standing, i) => ({
    team: standing.Constructor,
    position: i + 1,
    points: standing.points,
    drivers: drivers.filter(
      (d) =>
        d.Constructors[0]?.constructorId === standing.Constructor.constructorId
    ),
  }));
