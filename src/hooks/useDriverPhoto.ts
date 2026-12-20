import { useQuery } from '@tanstack/react-query';
import { getHeadshot } from '../api/openf1';
import driverPhotos from '../data/driverPhotos';
import type { Driver } from '../types/f1';

/** The bundled photo, or OpenF1's for drivers we don't have one of. */
export const useDriverPhoto = (driver: Driver | undefined) => {
  const local = driver && driverPhotos[driver.driverId];
  const { data, isLoading } = useQuery({
    queryKey: ['headshot', driver?.driverId],
    queryFn: () => getHeadshot(driver!.code!, driver!.familyName),
    enabled: !local && !!driver?.code,
    staleTime: Infinity,
  });
  return { photo: local ?? data ?? undefined, isLoading };
};
