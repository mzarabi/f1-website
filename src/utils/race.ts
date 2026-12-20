import type { Race, Session } from '../types/f1';
import { toDate } from './date';

export interface LabelledSession extends Session {
  key: string;
  label: string;
}

/** All sessions of a race weekend, in chronological order. */
export const getSessions = (race: Race): LabelledSession[] => {
  const all: [string, string, Session | undefined][] = [
    ['fp1', 'Practice 1', race.FirstPractice],
    ['fp2', 'Practice 2', race.SecondPractice],
    ['fp3', 'Practice 3', race.ThirdPractice],
    ['sq', 'Sprint Qualifying', race.SprintQualifying],
    ['sprint', 'Sprint', race.Sprint],
    ['qualifying', 'Qualifying', race.Qualifying],
    ['race', 'Race', { date: race.date, time: race.time }],
  ];

  return all
    .flatMap(([key, label, session]) =>
      session ? [{ key, label, date: session.date, time: session.time }] : []
    )
    .sort((a, b) => toDate(a).getTime() - toDate(b).getTime());
};

export const hasSprint = (race: Race) =>
  Boolean(race.Sprint || race.SprintQualifying);

export const findNextRace = (races: Race[], now = new Date()) =>
  races.find((race) => toDate(race) > now);

export type RaceStatus = 'past' | 'next' | 'future';

export const getRaceStatus = (
  race: Race,
  races: Race[],
  now = new Date()
): RaceStatus => {
  if (toDate(race) <= now) return 'past';
  return findNextRace(races, now)?.round === race.round ? 'next' : 'future';
};

/**
 * The API gives lapped cars a time measured from another lapped car, which
 * reads as if they were close to the winner, so their status is shown instead.
 */
export const formatResultTime = ({
  status,
  Time,
}: {
  status: string;
  Time?: { time: string };
}) => (status === 'Lapped' ? status : (Time?.time ?? status));
