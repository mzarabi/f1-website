import { Container, Typography } from '@mui/material';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../components/PageHeader/PageHeader';
import PointsChart from '../../components/PointsChart/PointsChart';
import QueryState from '../../components/QueryState/QueryState';
import StatGrid, { Panel } from '../../components/StatGrid/StatGrid';
import styles from '../../components/StatGrid/StatGrid.module.css';
import { getTeam } from '../../data/teams';
import { useConstructorStandings, useSeasonResults } from '../../hooks/queries';
import {
  byDriver,
  byTeam,
  cumulativePoints,
  getStats,
} from '../../utils/season';
import sharedStyles from '../../styles/shared.module.css';

const TeamDetailPage = () => {
  const { constructorId = '' } = useParams<{ constructorId: string }>();
  const standings = useConstructorStandings();
  const season = standings.data?.season;
  const results = useSeasonResults(season);

  const standing = standings.data?.items.find(
    (s) => s.Constructor.constructorId === constructorId
  );
  const rounds = results.data ?? [];
  const isTeam = byTeam(constructorId);
  const stats = getStats(rounds, isTeam);
  const entries = rounds.flatMap((round) => round.Results.filter(isTeam));
  const drivers = [
    ...new Map(entries.map((r) => [r.Driver.driverId, r.Driver])).values(),
  ]
    .map((driver) => {
      // Only what was scored for this team, for drivers who switched.
      const own = (r: (typeof entries)[number]) =>
        isTeam(r) && byDriver(driver.driverId)(r);
      const values = cumulativePoints(rounds, own);
      return {
        id: driver.driverId,
        name: `${driver.givenName} ${driver.familyName}`,
        values,
        points: values.at(-1) ?? 0,
        races: entries.filter(own).length,
        ...getStats(rounds, own),
      };
    })
    .sort((a, b) => b.points - a.points);
  const car = getTeam(constructorId).photo;

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <QueryState query={standings}>
          {standing ? (
            <>
              <PageHeader
                title={standing.Constructor.name}
                stats={[
                  {
                    label: `${season} Position`,
                    value: standing.position ?? '-',
                  },
                  { label: 'Points', value: standing.points },
                  { label: 'Wins', value: standing.wins },
                ]}
              />
              {car && (
                <Panel title={`${standing.Constructor.nationality} team`}>
                  <img
                    src={car}
                    alt={`${standing.Constructor.name} car`}
                    style={{ display: 'block', width: '100%', maxWidth: 620 }}
                  />
                </Panel>
              )}

              <QueryState query={results}>
                <Panel title="Season in numbers">
                  <StatGrid
                    stats={[
                      { label: 'Podiums', value: stats.podiums },
                      { label: 'Pole starts', value: stats.poleStarts },
                      {
                        label: 'Best finish',
                        value: stats.best ? `P${stats.best}` : '-',
                      },
                      { label: 'Not classified', value: stats.notClassified },
                    ]}
                  />
                </Panel>

                <Panel title="Drivers">
                  <div className={styles.scroll}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Driver</th>
                          <th>Races</th>
                          <th>Wins</th>
                          <th>Podiums</th>
                          <th>Points</th>
                        </tr>
                      </thead>
                      <tbody>
                        {drivers.map((d) => (
                          <tr key={d.id}>
                            <td>
                              <Link to={`/drivers/${d.id}`}>{d.name}</Link>
                            </td>
                            <td>{d.races}</td>
                            <td>{d.wins}</td>
                            <td>{d.podiums}</td>
                            <td>{d.points}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>

                <Panel title="Points progression by driver">
                  <PointsChart rounds={rounds} series={drivers} />
                </Panel>
              </QueryState>
            </>
          ) : (
            <Typography variant="h5" sx={{ color: '#fff' }}>
              No team called “{constructorId}” raced in {season}.
            </Typography>
          )}
        </QueryState>
      </Container>
    </div>
  );
};

export default TeamDetailPage;
