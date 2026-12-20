const API_BASE_URL = 'https://api.jolpi.ca/ergast/f1';

export interface MRData {
  total: string;
  RaceTable: { Races: unknown[] };
  DriverTable: { Drivers: unknown[] };
  ConstructorTable: { Constructors: unknown[] };
  StandingsTable: {
    StandingsLists: {
      DriverStandings?: unknown[];
      ConstructorStandings?: unknown[];
    }[];
  };
}

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`F1 API request failed (${status})`);
  }
}

export const PAGE_SIZE = 100;

export const fetchMRData = async (
  path: string,
  offset = 0
): Promise<MRData> => {
  const url = `${API_BASE_URL}/${path}?limit=${PAGE_SIZE}&offset=${offset}`;
  let response = await fetch(url);
  // The API allows short bursts only, so back off when it says so.
  for (const delay of [1000, 2500, 5000]) {
    if (response.status !== 429) break;
    await new Promise((resolve) => setTimeout(resolve, delay));
    response = await fetch(url);
  }
  if (!response.ok) {
    throw new ApiError(response.status);
  }
  const data: { MRData: MRData } = await response.json();
  return data.MRData;
};

export interface SeasonData<T> {
  season: number;
  items: T[];
}

/**
 * Loads a season's data. When no year is requested and the current season has
 * nothing published yet (January to March), the previous season is returned.
 */
export const fetchSeason = async <T>(
  load: (year: number) => Promise<T[]>,
  year?: number
): Promise<SeasonData<T>> => {
  const season = year ?? new Date().getFullYear();
  const items = await load(season);

  if (items.length === 0 && year === undefined) {
    return { season: season - 1, items: await load(season - 1) };
  }

  return { season, items };
};
