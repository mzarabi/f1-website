import type {
  QualifyingRace,
  Result,
  RaceWithResults,
  Round,
  SprintRace,
} from '../types/f1';

export const mergeRounds = (
  races: RaceWithResults[],
  sprints: SprintRace[]
): Round[] => {
  const rounds = new Map<string, Round>();
  const roundFor = (race: RaceWithResults | SprintRace) => {
    let round = rounds.get(race.round);
    if (!round) {
      round = { ...race, Results: [], SprintResults: [] };
      rounds.set(race.round, round);
    }
    return round;
  };

  races.forEach((race) => roundFor(race).Results.push(...race.Results));
  sprints.forEach((race) =>
    roundFor(race).SprintResults.push(...race.SprintResults)
  );

  return [...rounds.values()].sort((a, b) => Number(a.round) - Number(b.round));
};

type Matches = (result: Result) => boolean;

export const byDriver =
  (driverId: string): Matches =>
  (result) =>
    result.Driver.driverId === driverId;

export const byTeam =
  (constructorId: string): Matches =>
  (result) =>
    result.Constructor.constructorId === constructorId;

const sumPoints = (results: Result[]) =>
  results.reduce((total, result) => total + Number(result.points), 0);

/** Running points total after each round, sprints included. */
export const cumulativePoints = (rounds: Round[], matches: Matches) => {
  let total = 0;
  return rounds.map((round) => {
    total += sumPoints(
      [...round.Results, ...round.SprintResults].filter(matches)
    );
    return total;
  });
};

const isClassified = (result: Result) => /^\d+$/.test(result.positionText);

export const getStats = (rounds: Round[], matches: Matches) => {
  const results = rounds.flatMap((round) => round.Results.filter(matches));
  const finishes = results.filter(isClassified).map((r) => Number(r.position));

  return {
    wins: finishes.filter((position) => position === 1).length,
    podiums: finishes.filter((position) => position <= 3).length,
    poleStarts: results.filter((r) => r.grid === '1').length,
    best: finishes.length ? Math.min(...finishes) : undefined,
    notClassified: results.length - finishes.length,
  };
};

export interface HeadToHead {
  teammate: Result['Driver'];
  races: number;
  /** [driver, teammate] */
  race: [number, number];
  qualifying: [number, number];
  points: [number, number];
}

/**
 * Compares a driver with each teammate, counting only the weekends where both
 * drove for the same team.
 */
export const headToHead = (
  rounds: Round[],
  driverId: string,
  qualifying: QualifyingRace[] = []
): HeadToHead[] => {
  const byTeammate = new Map<string, HeadToHead>();

  for (const round of rounds) {
    const own = round.Results.find(byDriver(driverId));
    if (!own) continue;

    const grid = qualifying
      .filter((q) => q.round === round.round)
      .flatMap((q) => q.QualifyingResults);
    const qualified = (id: string) =>
      grid.find((q) => q.Driver.driverId === id);

    const teammates = round.Results.filter(
      (r) => byTeam(own.Constructor.constructorId)(r) && !byDriver(driverId)(r)
    );

    for (const other of teammates) {
      const id = other.Driver.driverId;
      const entry = byTeammate.get(id) ?? {
        teammate: other.Driver,
        races: 0,
        race: [0, 0],
        qualifying: [0, 0],
        points: [0, 0],
      };
      byTeammate.set(id, entry);

      entry.races += 1;
      // Only a race both were classified in says who finished ahead.
      if (isClassified(own) && isClassified(other)) {
        const ahead = Number(own.position) < Number(other.position) ? 0 : 1;
        entry.race[ahead] += 1;
      }
      const [ownQualy, otherQualy] = [qualified(driverId), qualified(id)];
      if (ownQualy && otherQualy) {
        const ahead =
          Number(ownQualy.position) < Number(otherQualy.position) ? 0 : 1;
        entry.qualifying[ahead] += 1;
      }
      [own, other].forEach((result, i) => {
        entry.points[i] += sumPoints(
          [...round.Results, ...round.SprintResults].filter(
            (r) =>
              byDriver(result.Driver.driverId)(r) &&
              byTeam(own.Constructor.constructorId)(r)
          )
        );
      });
    }
  }

  return [...byTeammate.values()].sort((a, b) => b.races - a.races);
};
