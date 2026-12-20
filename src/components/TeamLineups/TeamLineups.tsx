import { Link } from 'react-router-dom';
import { getTeam } from '../../data/teams';
import type { ConstructorStanding, DriverStanding } from '../../types/f1';
import { hexToRgb } from '../../utils/color';
import { groupByTeam } from '../../utils/drivers';
import DriverGrid from '../DriverGrid/DriverGrid';
import styles from './TeamLineups.module.css';

const TeamLineups = ({
  teams,
  drivers,
  positions,
}: {
  teams: ConstructorStanding[];
  drivers: DriverStanding[];
  positions: Map<string, number>;
}) => (
  <div className={styles.grid}>
    {groupByTeam(teams, drivers).map((group) => {
      const { constructorId, name } = group.team;
      const { color = '#5d5d5d', logo } = getTeam(constructorId);
      // Drivers arrive in championship order, so substitutes come last.
      const regulars = group.drivers.slice(0, 2);
      const others = group.drivers.slice(2);

      return (
        <section
          key={constructorId}
          className={styles.team}
          style={{ '--team-rgb': hexToRgb(color) } as React.CSSProperties}
        >
          <header>
            {logo && <img src={logo} alt="" />}
            <h2>
              <Link to={`/teams/${constructorId}`}>
                {name.replace(' F1 Team', '')}
              </Link>
            </h2>
            <p>
              P{group.position} · {group.points} PTS
            </p>
          </header>

          <DriverGrid standings={regulars} positions={positions} pair />

          {others.length > 0 && (
            <p className={styles.others}>
              Also drove:{' '}
              {others.map(({ Driver }, i) => (
                <span key={Driver.driverId}>
                  {i > 0 && ', '}
                  <Link to={`/drivers/${Driver.driverId}`}>
                    {Driver.familyName}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </section>
      );
    })}
  </div>
);

export default TeamLineups;
