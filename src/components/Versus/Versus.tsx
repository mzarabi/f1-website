import { Link } from 'react-router-dom';
import { SERIES_COLORS } from '../../utils/chartColors';
import type { HeadToHead } from '../../utils/season';
import { TextSkeleton } from '../Skeleton/layouts';
import styles from './Versus.module.css';

interface VersusProps {
  comparison: HeadToHead;
  /** Surname of the driver whose page this is. */
  driverName: string;
  /** The teammate's series slot in the points chart. */
  slot: number;
  /** False while qualifying is loading, or if it failed to. */
  hasQualifying: boolean;
  qualifyingLoading: boolean;
  /** Tighter spacing, so that stacked comparisons fit beside the chart. */
  compact: boolean;
}

const Versus = ({
  comparison,
  driverName,
  slot,
  hasQualifying,
  qualifyingLoading,
  compact,
}: VersusProps) => {
  const { teammate } = comparison;
  const colors = [SERIES_COLORS[0], SERIES_COLORS[slot] ?? '#8a8f99'];
  const rows: [string, [number, number]][] = [
    ['Race H2H', comparison.race],
    ['Qualifying H2H', comparison.qualifying],
    ['Points', comparison.points],
  ];

  return (
    <section
      className={`${styles.versus} ${compact ? styles.compact : ''}`}
      aria-label={`${driverName} vs ${teammate.familyName}`}
    >
      <div className={styles.names}>
        {[driverName, teammate.familyName].map((name, i) => (
          <span key={name}>
            <i style={{ background: colors[i] }} />
            {i === 0 ? (
              name
            ) : (
              <Link to={`/drivers/${teammate.driverId}`}>{name}</Link>
            )}
          </span>
        ))}
      </div>

      <dl>
        {rows.map(([label, values]) => (
          <div key={label}>
            <dt>{label}</dt>
            {values.map((value, i) => (
              <dd key={i}>
                {label !== 'Qualifying H2H' || hasQualifying ? (
                  value
                ) : qualifyingLoading ? (
                  <TextSkeleton width="2ch" />
                ) : (
                  '–'
                )}
              </dd>
            ))}
            <dd className={styles.bar} aria-hidden="true">
              {values.map((value, i) => (
                <span
                  key={i}
                  style={{ flexGrow: value, background: colors[i] }}
                />
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default Versus;
