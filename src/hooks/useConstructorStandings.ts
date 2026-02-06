import { useQuery } from '@tanstack/react-query';
import {
  getConstructorStandings,
  StandingsData,
} from '../services/driverService';
import type { ConstructorStanding } from '../types/constructorStandings';

export const useConstructorStandings = (year?: number) => {
  return useQuery<StandingsData<ConstructorStanding[]>>({
    queryKey: ['constructorStandings', year],
    queryFn: () => getConstructorStandings(year),
  });
};
