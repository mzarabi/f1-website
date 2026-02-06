import { useQuery } from '@tanstack/react-query';
import { getDriverStandings, StandingsData } from '../services/driverService';
import type { DriverStanding } from '../types/driverStandings';

export const useDriverStandings = () => {
  return useQuery<StandingsData<DriverStanding[]>>({
    queryKey: ['driverStandings'],
    queryFn: getDriverStandings,
  });
};
