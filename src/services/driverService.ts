import { DriversResponse } from '../types/driver';
import { ConstructorStandingsResponse } from '../types/constructorStandings';

const API_BASE_URL = 'https://api.jolpi.ca/ergast/f1';

const getCurrentYear = () => new Date().getFullYear();

export const getDriverList = async () => {
  const year = getCurrentYear();
  const response = await fetch(`${API_BASE_URL}/${year}/drivers/`);
  const data: DriversResponse = await response.json();
  return data.MRData.DriverTable.Drivers;
};

export const getDriverStandings = async () => {
  const year = getCurrentYear();
  const response = await fetch(`${API_BASE_URL}/${year}/driverstandings/`);
  const data = await response.json();
  return data.MRData.StandingsTable.StandingsLists[0].DriverStandings;
};

export const getConstructorStandings = async () => {
  const year = getCurrentYear();
  const response = await fetch(`${API_BASE_URL}/${year}/constructorstandings/`);
  const data: ConstructorStandingsResponse = await response.json();
  return data.MRData.StandingsTable.StandingsLists[0].ConstructorStandings;
};
