import { useQuery } from '@tanstack/react-query';
import {
  getConstructorStandings,
  StandingsData,
} from '../services/driverService';
import type { ConstructorStanding } from '../types/constructorStandings';

export const useConstructorStandings = () => {
  return useQuery<StandingsData<ConstructorStanding[]>>({
    queryKey: ['constructorStandings'],
    queryFn: getConstructorStandings,
  });
};
