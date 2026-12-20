import { Link } from 'react-router-dom';
import { getTeam } from '../../data/teams';
import { useDriverPhoto } from '../../hooks/useDriverPhoto';
import type { DriverStanding } from '../../types/f1';
import { hexToRgb } from '../../utils/color';
import LazyImage from '../common/LazyImage';
import Skeleton from '../Skeleton/Skeleton';
import styles from './DriverGrid.module.css';

const DriverCard = ({
  standing,
  position,
}: {
  standing: DriverStanding;
  position: number;
}) => {
  const { Driver: driver, points } = standing;
  const team = standing.Constructors[0];
  const { photo, isLoading } = useDriverPhoto(driver);
  const color = getTeam(team?.constructorId).color ?? '#5d5d5d';

  return (
    <Link
      to={`/drivers/${driver.driverId}`}
      className={styles.driverCard}
      style={{ '--team-rgb': hexToRgb(color) } as React.CSSProperties}
    >
      <div className={styles.driverMedia}>
        {photo ? (
          <LazyImage
            src={photo}
            alt={`${driver.givenName} ${driver.familyName}`}
            className={styles.driverImage}
          />
        ) : isLoading ? (
          <Skeleton height="100%" />
        ) : (
          <div className={styles.driverFallback}>{driver.code}</div>
        )}
      </div>

      <div className={styles.cardTopRow}>
        <span className={styles.position}>P{position}</span>
        <span className={styles.points}>{points} PTS</span>
      </div>

      <div className={styles.driverInfo}>
        <div className={styles.driverFirstName}>{driver.givenName}</div>
        <div className={styles.driverLastName}>{driver.familyName}</div>
        <div className={styles.team}>
          {team?.name}
          {driver.permanentNumber && ` · #${driver.permanentNumber}`}
        </div>
      </div>
    </Link>
  );
};

const DriverGrid = ({
  standings,
  positions,
  pair,
}: {
  standings: DriverStanding[];
  /** Championship position by driverId, whatever order the cards are in. */
  positions: Map<string, number>;
  /** Two teammates sharing the width of their team's panel. */
  pair?: boolean;
}) => (
  <div className={pair ? styles.pair : styles.grid}>
    {standings.map((standing) => (
      <DriverCard
        key={standing.Driver.driverId}
        standing={standing}
        position={positions.get(standing.Driver.driverId)!}
      />
    ))}
  </div>
);

export default DriverGrid;
