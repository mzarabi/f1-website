import { useQuery } from '@tanstack/react-query';

interface Driver {
  givenName: string;
  familyName: string;
}

interface Constructor {
  constructorId: string;
  name: string;
}

interface Time {
  time: string;
}

interface Result {
  position: string;
  Driver: Driver;
  Constructor: Constructor;
  Time: Time;
}

interface Race {
  raceName: string;
  Circuit: {
    circuitName: string;
  };
  Results: Result[];
}

interface RaceData {
  MRData: {
    total: string;
    RaceTable: {
      Races: Race[];
    };
  };
}

const fetchRaceResults = async (): Promise<Race | null> => {
  const year = new Date().getFullYear();
  let initialResponse = await fetch(
    `https://api.jolpi.ca/ergast/f1/${year}/results/`
  );
  let initialData: RaceData = await initialResponse.json();
  let total = parseInt(initialData.MRData.total);

  // If no results for current year, try previous year
  if (total === 0) {
    const previousYear = year - 1;
    initialResponse = await fetch(
      `https://api.jolpi.ca/ergast/f1/${previousYear}/results/`
    );
    initialData = await initialResponse.json();
    total = parseInt(initialData.MRData.total);

    if (total === 0) return null;

    const limit = 30;
    const offset = Math.max(0, total - limit);

    const response = await fetch(
      `https://api.jolpi.ca/ergast/f1/${previousYear}/results/?offset=${offset}`
    );
    const data: RaceData = await response.json();
    const races = data.MRData.RaceTable.Races;

    return races.length > 0 ? races[races.length - 1] : null;
  }

  const limit = 30;
  const offset = Math.max(0, total - limit);

  const response = await fetch(
    `https://api.jolpi.ca/ergast/f1/${year}/results/?offset=${offset}`
  );
  const data: RaceData = await response.json();
  const races = data.MRData.RaceTable.Races;

  return races.length > 0 ? races[races.length - 1] : null;
};

export const useRaceResults = () => {
  return useQuery({
    queryKey: ['raceResults'],
    queryFn: fetchRaceResults,
  });
};
