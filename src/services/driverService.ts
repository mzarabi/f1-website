import { DriversResponse } from '../types/driver';
import { ConstructorStandingsResponse } from '../types/constructorStandings';

const API_BASE_URL = 'https://api.jolpi.ca/ergast/f1';

const getCurrentYear = () => new Date().getFullYear();

export interface StandingsData<T> {
  standings: T;
  season: string;
}

export const getDriverList = async () => {
  const year = getCurrentYear();
  const response = await fetch(`${API_BASE_URL}/${year}/drivers/`);
  const data: DriversResponse = await response.json();
  return data.MRData.DriverTable.Drivers;
};

export const getDriverStandings = async (): Promise<StandingsData<any[]>> => {
  const year = getCurrentYear();
  const response = await fetch(`${API_BASE_URL}/${year}/driverstandings/`);
  const data = await response.json();
  const standingsList = data.MRData.StandingsTable.StandingsLists[0];
  const standings = standingsList?.DriverStandings;

  // If no standings for current year, try previous year
  if (!standings || standings.length === 0) {
    const previousYear = year - 1;
    const prevResponse = await fetch(
      `${API_BASE_URL}/${previousYear}/driverstandings/`
    );
    const prevData = await prevResponse.json();
    const prevStandingsList = prevData.MRData.StandingsTable.StandingsLists[0];
    return {
      standings: prevStandingsList?.DriverStandings || [],
      season: String(previousYear),
    };
  }

  return {
    standings,
    season: String(year),
  };
};

export const getConstructorStandings = async (): Promise<
  StandingsData<any[]>
> => {
  const year = getCurrentYear();
  const response = await fetch(`${API_BASE_URL}/${year}/constructorstandings/`);
  const data: ConstructorStandingsResponse = await response.json();
  const standingsList = data.MRData.StandingsTable.StandingsLists[0];
  const standings = standingsList?.ConstructorStandings;

  // If no standings for current year, try previous year
  if (!standings || standings.length === 0) {
    const previousYear = year - 1;
    const prevResponse = await fetch(
      `${API_BASE_URL}/${previousYear}/constructorstandings/`
    );
    const prevData: ConstructorStandingsResponse = await prevResponse.json();
    const prevStandingsList = prevData.MRData.StandingsTable.StandingsLists[0];
    return {
      standings: prevStandingsList?.ConstructorStandings || [],
      season: String(previousYear),
    };
  }

  return {
    standings,
    season: String(year),
  };
};
