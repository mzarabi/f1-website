import { Link } from 'react-router-dom';
import { getTeam } from '../../data/teams';
import type { ConstructorStanding, DriverStanding } from '../../types/f1';
import { hexToRgb } from '../../utils/color';
import { groupByTeam } from '../../utils/drivers';
import LazyImage from '../common/LazyImage';
import styles from './ConstructorGrid.module.css';

const TeamCard = ({
  standing,
  position,
  drivers,
}: {
  standing: ConstructorStanding;
  position: number;
  drivers: DriverStanding[];
}) => {
  const { constructorId, name } = standing.Constructor;
  const team = getTeam(constructorId);
  const shortName = name.replace(' F1 Team', '');

  return (
    <Link
      to={`/teams/${constructorId}`}
      className={styles.card}
      style={
        {
          '--team-rgb': hexToRgb(team.color ?? '#5d5d5d'),
        } as React.CSSProperties
      }
    >
      <div className={styles.topRow}>
        <span className={styles.pill}>P{position}</span>
        <span className={styles.pill}>{standing.points} PTS</span>
      </div>

      <div className={styles.media}>
        {team.photo && (
          <LazyImage
            src={team.photo}
            alt={`${shortName} car`}
            className={styles.car}
          />
        )}
      </div>

      <div className={styles.info}>
        <div>
          <h2>{shortName}</h2>
          <p>{drivers.map((d) => d.Driver.familyName).join(' · ')}</p>
        </div>
        {team.logo && <img src={team.logo} alt="" className={styles.logo} />}
      </div>
    </Link>
  );
};

const ConstructorGrid = ({
  standings,
  drivers,
}: {
  standings: ConstructorStanding[];
  drivers: DriverStanding[];
}) => (
  <div className={styles.grid}>
    {groupByTeam(standings, drivers).map((group, i) => (
      <TeamCard
        key={group.team.constructorId}
        standing={standings[i]}
        position={group.position}
        drivers={group.drivers}
      />
    ))}
  </div>
);

export default ConstructorGrid;
