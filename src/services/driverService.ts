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

export const getDriverStandings = async (
  year?: number
): Promise<StandingsData<any[]>> => {
  const targetYear = year || getCurrentYear();
  const response = await fetch(
    `${API_BASE_URL}/${targetYear}/driverstandings/`
  );
  const data = await response.json();
  const standingsList = data.MRData.StandingsTable.StandingsLists[0];
  const standings = standingsList?.DriverStandings;

  // If no standings for requested year and no specific year was requested, try previous year
  if ((!standings || standings.length === 0) && !year) {
    const previousYear = targetYear - 1;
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
    standings: standings || [],
    season: String(targetYear),
  };
};

export const getConstructorStandings = async (
  year?: number
): Promise<StandingsData<any[]>> => {
  const targetYear = year || getCurrentYear();
  const response = await fetch(
    `${API_BASE_URL}/${targetYear}/constructorstandings/`
  );
  const data: ConstructorStandingsResponse = await response.json();
  const standingsList = data.MRData.StandingsTable.StandingsLists[0];
  const standings = standingsList?.ConstructorStandings;

  // If no standings for requested year and no specific year was requested, try previous year
  if ((!standings || standings.length === 0) && !year) {
    const previousYear = targetYear - 1;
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
    standings: standings || [],
    season: String(targetYear),
  };
};
