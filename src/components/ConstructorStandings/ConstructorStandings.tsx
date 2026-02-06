import React from 'react';
import { useConstructorStandings } from '../../hooks/useConstructorStandings';
import { teamColors } from '../../utils/teamColors';
import styles from './ConstructorStandings.module.css';

interface ConstructorStandingsProps {
  year?: number;
}

const ConstructorStandings: React.FC<ConstructorStandingsProps> = ({
  year,
}) => {
  const {
    data: standingsData,
    isLoading,
    error,
  } = useConstructorStandings(year);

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
            <th>Team</th>
            <th>Points</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((standing, index) => {
            const teamName = standing.Constructor.name;
            const teamColor = teamColors[teamName] || '#ffffff';

            return (
              <tr key={standing.Constructor.name}>
                <td>{index + 1}</td>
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

export default ConstructorStandings;
