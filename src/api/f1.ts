import type {
  ConstructorStanding,
  DriverStanding,
  QualifyingRace,
  Race,
  RaceWithResults,
  SprintRace,
} from '../types/f1';
import { mergeRounds } from '../utils/season';
import { ApiError, PAGE_SIZE, fetchMRData, fetchSeason } from './client';

export const getSchedule = (year?: number) =>
  fetchSeason(
    async (y) => (await fetchMRData(`${y}/races/`)).RaceTable.Races as Race[],
    year
  );

export const getDriverStandings = (year?: number) =>
  fetchSeason(async (y) => {
    const data = await fetchMRData(`${y}/driverstandings/`);
    return (data.StandingsTable.StandingsLists[0]?.DriverStandings ??
      []) as DriverStanding[];
  }, year);

export const getConstructorStandings = (year?: number) =>
  fetchSeason(async (y) => {
    const data = await fetchMRData(`${y}/constructorstandings/`);
    return (data.StandingsTable.StandingsLists[0]?.ConstructorStandings ??
      []) as ConstructorStanding[];
  }, year);

const getRaces = async (path: string) =>
  (await fetchMRData(path)).RaceTable.Races as RaceWithResults[];

export const getLatestRace = () =>
  fetchSeason(async (y) => {
    try {
      return await getRaces(`${y}/last/results/`);
    } catch (error) {
      // "last" is a 404, not an empty list, until the season's first race.
      if (error instanceof ApiError && error.status === 404) return [];
      throw error;
    }
  });

export const getRaceResult = async (season: number, round: string) =>
  (await getRaces(`${season}/${round}/results/`))[0] ?? null;

export const getSprintResult = async (season: number, round: string) => {
  const races = (await getRaces(
    `${season}/${round}/sprint/`
  )) as unknown as SprintRace[];
  return races[0]?.SprintResults ?? [];
};

/** Fastest in qualifying, which grid penalties can move off the front row. */
export const getPole = async (season: number, round: string) => {
  const races = (await getRaces(
    `${season}/${round}/qualifying/`
  )) as unknown as QualifyingRace[];
  return races[0]?.QualifyingResults[0] ?? null;
};

/** Every round's winner in a single request. */
export const getWinners = (season: number) => getRaces(`${season}/results/1/`);

/**
 * The API pages by result row, so a race can be split across two pages.
 * Pages are fetched one at a time to stay within the rate limit.
 */
const getAllRaces = async <T extends Race>(path: string) => {
  const races: T[] = [];
  let total = 1;
  for (let offset = 0; offset < total; offset += PAGE_SIZE) {
    const data = await fetchMRData(path, offset);
    total = Number(data.total);
    races.push(...(data.RaceTable.Races as T[]));
  }
  return races;
};

export const getSeasonResults = async (season: number) =>
  mergeRounds(
    await getAllRaces<RaceWithResults>(`${season}/results/`),
    await getAllRaces<SprintRace>(`${season}/sprint/`)
  );

/**
 * Qualifying for the given teams only: the whole grid takes enough requests to
 * hit the rate limit. A round can appear once per team; headToHead reads both.
 */
export const getTeamQualifying = async (
  season: number,
  constructorIds: string[]
) => {
  const races: QualifyingRace[] = [];
  for (const id of constructorIds) {
    races.push(
      ...(await getAllRaces<QualifyingRace>(
        `${season}/constructors/${id}/qualifying/`
      ))
    );
  }
  return races;
};
