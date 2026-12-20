import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchSeason } from './client';
import { getLatestRace } from './f1';

const year = new Date().getFullYear();
const onlyPreviousSeason = async (y: number) => (y < year ? ['a'] : []);

afterEach(() => vi.unstubAllGlobals());

describe('season fallback', () => {
  it('uses the previous season while the current one is empty', async () => {
    expect(await fetchSeason(onlyPreviousSeason)).toEqual({
      season: year - 1,
      items: ['a'],
    });
  });

  it('does not fall back when a year is requested', async () => {
    expect(await fetchSeason(onlyPreviousSeason, year)).toEqual({
      season: year,
      items: [],
    });
  });

  it('treats the 404 for a season without results as empty', async () => {
    vi.stubGlobal('fetch', async (url: string) =>
      url.includes(`/${year}/`)
        ? new Response('{}', { status: 404 })
        : Response.json({ MRData: { RaceTable: { Races: ['last'] } } })
    );
    expect(await getLatestRace()).toEqual({
      season: year - 1,
      items: ['last'],
    });
  });

  it('still reports other failures', async () => {
    vi.stubGlobal('fetch', async () => new Response('{}', { status: 500 }));
    await expect(getLatestRace()).rejects.toThrow('500');
  });
});
