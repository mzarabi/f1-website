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

  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Pos</th>
            <th>Driver</th>
            <th>Team</th>
            <th>Points</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((standing, index) => {
            const teamName = standing.Constructors[0]?.name || '';
            const teamColor = teamColors[teamName] || '#ffffff';

            return (
              <tr key={standing.Driver.familyName}>
                <td>{index + 1}</td>
                <td>
                  {standing.Driver.givenName} {standing.Driver.familyName}
                </td>
                <td>
                  <span
                    className={styles.teamName}
                    style={{
                      borderLeft: `4px solid ${teamColor}`,
                      paddingLeft: '10px',
                    }}
                  >
                    {teamName}
                  </span>
                </td>
                <td>{standing.points}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default DriverStandings;
