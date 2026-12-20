import { useQuery } from '@tanstack/react-query';
import * as api from '../api/f1';

export const useSchedule = () =>
  useQuery({ queryKey: ['schedule'], queryFn: () => api.getSchedule() });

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

export const useSeasonResults = (season: number | undefined) =>
  useQuery({
    queryKey: ['seasonResults', season],
    queryFn: () => api.getSeasonResults(season!),
    enabled: season !== undefined,
  });

export const useTeamQualifying = (
  season: number | undefined,
  constructorIds: string[]
) =>
  useQuery({
    queryKey: ['teamQualifying', season, constructorIds],
    queryFn: () => api.getTeamQualifying(season!, constructorIds),
    enabled: season !== undefined && constructorIds.length > 0,
  });

export const useSprintResult = (
  season: number | undefined,
  round: string,
  enabled: boolean
) =>
  useQuery({
    queryKey: ['sprintResult', season, round],
    queryFn: () => api.getSprintResult(season!, round),
    enabled: enabled && season !== undefined,
  });

export const usePole = (
  season: number | undefined,
  round: string,
  enabled: boolean
) =>
  useQuery({
    queryKey: ['pole', season, round],
    queryFn: () => api.getPole(season!, round),
    enabled: enabled && season !== undefined,
  });
