import { useQuery } from '@tanstack/react-query';

interface Driver {
  givenName: string;
  familyName: string;
}

interface Constructor {
  constructorId: string;
  name: string;
}

interface QualifyingResult {
  position: string;
  Driver: Driver;
  Constructor: Constructor;
  Q1?: string;
  Q2?: string;
  Q3?: string;
}

interface Qualifying {
  raceName: string;
  Circuit: {
    circuitName: string;
  };
  QualifyingResults: QualifyingResult[];
}

interface QualifyingData {
  MRData: {
    total: string;
    RaceTable: {
      Races: Qualifying[];
    };
  };
}

const fetchQualifyingResults = async (): Promise<Qualifying | null> => {
  const year = new Date().getFullYear();
  const initialResponse = await fetch(
    `https://api.jolpi.ca/ergast/f1/${year}/qualifying/`
  );
  const initialData: QualifyingData = await initialResponse.json();
  const total = parseInt(initialData.MRData.total);

  if (total === 0) return null;

  const limit = 30;
  const offset = Math.max(0, total - limit);

  const response = await fetch(
    `https://api.jolpi.ca/ergast/f1/${year}/qualifying/?offset=${offset}`
  );
  const data: QualifyingData = await response.json();
  const qualifyingSessions = data.MRData.RaceTable.Races;

  return qualifyingSessions.length > 0
    ? qualifyingSessions[qualifyingSessions.length - 1]
    : null;
};

export const useQualifyingResults = () => {
  return useQuery({
    queryKey: ['qualifyingResults'],
    queryFn: fetchQualifyingResults,
  });
};
