import React from 'react';
import { useDriverStandings } from '../../hooks/useDriverStandings';
import { teamColors } from '../../utils/teamColors';
import styles from './DriverStandings.module.css';

interface DriverStandingsProps {
  year?: number;
}

const DriverStandings: React.FC<DriverStandingsProps> = ({ year }) => {
  const { data: standingsData, isLoading, error } = useDriverStandings(year);

  if (isLoading) {
    return <div className={styles.loadingText}>Loading standings...</div>;
  }

  if (error) {
    return (
      <div className={styles.errorText}>
        Error loading standings: {error.message}
      </div>
    );
  }

  if (!standingsData?.standings) {
    return null;
  }

  const standings = standingsData.standings;
  const leaderPoints = Number(standings[0]?.points || 0);

  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Pos</th>
            <th>Driver</th>
            <th>Code</th>
            <th>No.</th>
            <th>Team</th>
            <th>Nat</th>
            <th>Wins</th>
            <th>Gap</th>
            <th>Points</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((standing, index) => {
            const teamName = standing.Constructors[0]?.name || '';
            const teamColor = teamColors[teamName] || '#ffffff';
            const points = Number(standing.points || 0);
            const gapToLeader = Math.max(0, leaderPoints - points);
            const rowClass =
              index === 0
                ? styles.topOne
                : index === 1
                  ? styles.topTwo
                  : index === 2
                    ? styles.topThree
                    : '';

            return (
              <tr key={standing.Driver.driverId} className={rowClass}>
                <td className={styles.positionCell}>
                  <span className={styles.positionPill}>{index + 1}</span>
                </td>
                <td>
                  {standing.Driver.givenName} {standing.Driver.familyName}
                </td>
                <td>
                  <span className={styles.metaPill}>
                    {standing.Driver.code || '--'}
                  </span>
                </td>
                <td>
                  <span className={styles.metaPill}>
                    {standing.Driver.permanentNumber
                      ? `#${standing.Driver.permanentNumber}`
                      : '--'}
                  </span>
                </td>
                <td>
                  <span
                    className={styles.teamName}
                    style={{
                      borderLeftColor: teamColor,
                    }}
                  >
                    {teamName}
                  </span>
                </td>
                <td className={styles.nationalityCell}>
                  {standing.Driver.nationality}
                </td>
                <td>
                  <span className={styles.winsPill}>{standing.wins}</span>
                </td>
                <td>
                  <span
                    className={`${styles.gapPill} ${index === 0 ? styles.gapLeader : ''}`}
                  >
                    {index === 0 ? 'Leader' : `+${gapToLeader}`}
                  </span>
                </td>
                <td>
                  <span className={styles.pointsPill}>{standing.points}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default DriverStandings;
