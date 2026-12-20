import { useQuery } from '@tanstack/react-query';
import * as api from '../api/f1';

export const useSchedule = () =>
  useQuery({ queryKey: ['schedule'], queryFn: () => api.getSchedule() });

export const useConstructors = (year?: number, enabled = true) =>
  useQuery({
    queryKey: ['constructors', year ?? 'latest'],
    queryFn: () => api.getConstructors(year),
    enabled,
  });

export const useDriverStandings = (year?: number) =>
  useQuery({
    queryKey: ['driverStandings', year ?? 'latest'],
    queryFn: () => api.getDriverStandings(year),
  });

export const useConstructorStandings = (year?: number, enabled = true) =>
  useQuery({
    queryKey: ['constructorStandings', year ?? 'latest'],
    queryFn: () => api.getConstructorStandings(year),
    enabled,
  });

export const useLatestRace = () =>
  useQuery({ queryKey: ['latestRace'], queryFn: api.getLatestRace });

export const useRaceResult = (
  season: number | undefined,
  round: string,
  enabled: boolean
) =>
  useQuery({
    queryKey: ['raceResult', season, round],
    queryFn: () => api.getRaceResult(season!, round),
    enabled: enabled && season !== undefined,
  });

export const useWinners = (season: number | undefined) =>
  useQuery({
    queryKey: ['winners', season],
    queryFn: () => api.getWinners(season!),
    enabled: season !== undefined,
  });

/**
 * Drivers who have raced this season. The API's driver list also includes
 * practice-only and test drivers, so this is derived from the standings.
 */
export const useDrivers = () =>
  useQuery({
    queryKey: ['driverStandings', 'latest'],
    queryFn: () => api.getDriverStandings(),
    select: ({ season, items }) => ({
      season,
      items: items
        .map((standing) => standing.Driver)
        .sort((a, b) => a.familyName.localeCompare(b.familyName)),
    }),
  });

export const useSeasonResults = (season: number | undefined) =>
  useQuery({
    queryKey: ['seasonResults', season],
    queryFn: () => api.getSeasonResults(season!),
    enabled: season !== undefined,
  });

export const useSeasonQualifying = (season: number | undefined) =>
  useQuery({
    queryKey: ['seasonQualifying', season],
    queryFn: () => api.getSeasonQualifying(season!),
    enabled: season !== undefined,
  });
