import type { Constructor, DriverStanding } from '../types/f1';

/** Teams ordered by their drivers' combined points, best first. */
export const groupByTeam = (standings: DriverStanding[]) => {
  const teams = new Map<
    string,
    { team: Constructor; drivers: DriverStanding[]; points: number }
  >();

  for (const standing of standings) {
    const team = standing.Constructors[0];
    if (!team) continue;

    const group = teams.get(team.constructorId) ?? {
      team,
      drivers: [],
      points: 0,
    };
    group.drivers.push(standing);
    group.points += Number(standing.points);
    teams.set(team.constructorId, group);
  }

  return [...teams.values()].sort((a, b) => b.points - a.points);
};
