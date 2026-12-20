/**
 * OpenF1 supplements the main API with tyre stints and driver photos.
 * Its free data starts in 2023. It identifies drivers by car number.
 */
import { ApiError } from './client';

const API_BASE_URL = 'https://api.openf1.org/v1';
export const OPENF1_FIRST_SEASON = 2023;

export interface OpenF1Session {
  session_key: number;
  date_start: string;
  is_cancelled?: boolean;
}

export interface Stint {
  driver_number: number;
  stint_number: number;
  lap_start: number;
  lap_end: number;
  compound: string | null;
  tyre_age_at_start: number | null;
}

interface OpenF1Driver {
  last_name: string | null;
  headshot_url: string | null;
}

const fetchOpenF1 = async <T>(path: string): Promise<T[]> => {
  const response = await fetch(`${API_BASE_URL}/${path}`);
  // An empty result is a 404.
  if (response.status === 404) return [];
  if (!response.ok) throw new ApiError(response.status);
  return response.json();
};

/** The two APIs share no IDs, so sessions are matched on their start time. */
export const findSession = (sessions: OpenF1Session[], start: Date) =>
  sessions.find(
    (s) =>
      !s.is_cancelled &&
      Math.abs(Date.parse(s.date_start) - start.getTime()) < 86_400_000
  );

export const getStints = async (
  year: number,
  type: 'Race' | 'Sprint',
  start: Date
) => {
  const sessions = await fetchOpenF1<OpenF1Session>(
    `sessions?year=${year}&session_name=${type}`
  );
  const session = findSession(sessions, start);
  return session
    ? fetchOpenF1<Stint>(`stints?session_key=${session.session_key}`)
    : [];
};

const plain = (name: string) =>
  name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** The newest photo, checking the surname because codes get reused. */
export const pickHeadshot = (drivers: OpenF1Driver[], familyName: string) =>
  drivers
    .filter(
      (d) => d.headshot_url && plain(d.last_name ?? '') === plain(familyName)
    )
    .at(-1)
    // The default size is a 93px thumbnail.
    ?.headshot_url?.replace('/1col/', '/4col/') ?? null;

export const getHeadshot = async (code: string, familyName: string) =>
  pickHeadshot(
    await fetchOpenF1<OpenF1Driver>(`drivers?name_acronym=${code}`),
    familyName
  );
