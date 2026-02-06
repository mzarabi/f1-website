import { ConstructorsResponse } from '../types/constructor';

const API_BASE_URL = 'https://api.jolpi.ca/ergast/f1';

const getCurrentYear = () => new Date().getFullYear();

export const getConstructorList = async () => {
  const year = getCurrentYear();
  const response = await fetch(`${API_BASE_URL}/${year}/constructors/`);
  const data: ConstructorsResponse = await response.json();
  return data.MRData.ConstructorTable.Constructors;
};
