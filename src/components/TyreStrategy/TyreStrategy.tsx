import { useQuery } from '@tanstack/react-query';
import { getStints } from '../../api/openf1';
import type { Result } from '../../types/f1';
import QueryState from '../QueryState/QueryState';
import { TyreSkeleton } from '../Skeleton/layouts';
import styles from './TyreStrategy.module.css';

const COMPOUNDS: Record<string, { label: string; className: string }> = {
  SOFT: { label: 'Soft', className: styles.soft },
  MEDIUM: { label: 'Medium', className: styles.medium },
  HARD: { label: 'Hard', className: styles.hard },
  INTERMEDIATE: { label: 'Intermediate', className: styles.intermediate },
  WET: { label: 'Wet', className: styles.wet },
};
const UNKNOWN = { label: 'Unknown', className: styles.unknown };

interface TyreStrategyProps {
  season: number;
  type: 'Race' | 'Sprint';
  start: Date;
  /** Sets which drivers are shown, and their order. */
  results: Result[];
}

const TyreStrategy = ({ season, type, start, results }: TyreStrategyProps) => {
  const query = useQuery({
    queryKey: ['stints', season, type, start.getTime()],
    queryFn: () => getStints(season, type, start),
  });
  const stints = (query.data ?? []).filter((s) => s.lap_end >= s.lap_start);
  const laps = Math.max(1, ...stints.map((s) => s.lap_end));
  const used = new Set(stints.map((s) => s.compound));
  // OpenF1 records a one-lap stint even for cars that never started.
  const starters = results.filter((r) => r.status !== 'Did not start');

  return (
    <QueryState query={query} skeleton={<TyreSkeleton />}>
      {stints.length === 0 ? (
        <p>No tyre data for this session.</p>
      ) : (
        <>
          <ul className={styles.legend}>
            {Object.entries(COMPOUNDS)
              .filter(([key]) => used.has(key))
              .map(([key, { label, className }]) => (
                <li key={key}>
                  <span className={className} />
                  {label}
                </li>
              ))}
          </ul>
          <ol className={styles.rows}>
            {starters.map(({ Driver, number }) => (
              <li key={Driver.driverId}>
                <span>{Driver.code ?? Driver.familyName}</span>
                <div className={styles.track}>
                  {stints
                    .filter((s) => String(s.driver_number) === number)
                    .map((stint) => {
                      const { label, className } =
                        COMPOUNDS[stint.compound ?? ''] ?? UNKNOWN;
                      const length = stint.lap_end - stint.lap_start + 1;
                      const age = stint.tyre_age_at_start;
                      return (
                        <div
                          key={stint.stint_number}
                          className={`${styles.stint} ${className}`}
                          style={{
                            left: `${((stint.lap_start - 1) / laps) * 100}%`,
                            width: `${(length / laps) * 100}%`,
                          }}
                          title={`${label}, laps ${stint.lap_start}–${stint.lap_end}${age ? `, ${age} laps old at the start` : ''}`}
                        >
                          {label[0]} {length}
                        </div>
                      );
                    })}
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </QueryState>
  );
};

export default TyreStrategy;
