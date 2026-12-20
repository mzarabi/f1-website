import { Container, Typography } from '@mui/material';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../components/PageHeader/PageHeader';
import PointsChart from '../../components/PointsChart/PointsChart';
import QueryState from '../../components/QueryState/QueryState';
import StatGrid, { Panel } from '../../components/StatGrid/StatGrid';
import styles from '../../components/StatGrid/StatGrid.module.css';
import driverPhotos from '../../data/driverPhotos';
import { useDriverStandings, useSeasonResults } from '../../hooks/queries';
import {
  byDriver,
  cumulativePoints,
  getStats,
  headToHead,
} from '../../utils/season';
import sharedStyles from '../../styles/shared.module.css';

const name = (driver: { givenName: string; familyName: string }) =>
  `${driver.givenName} ${driver.familyName}`;

const DriverDetailPage = () => {
  const { driverId = '' } = useParams<{ driverId: string }>();
  const standings = useDriverStandings();
  const season = standings.data?.season;
  const results = useSeasonResults(season);

  const standing = standings.data?.items.find(
    (s) => s.Driver.driverId === driverId
  );
  const rounds = results.data ?? [];
  const entries = rounds.flatMap((round) => {
    const result = round.Results.find(byDriver(driverId));
    const sprint = round.SprintResults.find(byDriver(driverId));
    return result ? [{ round, result, sprint }] : [];
  });
  const team = entries.at(-1)?.result.Constructor;
  const stats = getStats(rounds, byDriver(driverId));
  const comparisons = headToHead(rounds, driverId);
  const series = [
    ...(standing ? [standing.Driver] : []),
    ...comparisons.map((c) => c.teammate),
  ].map((driver) => ({
    id: driver.driverId,
    name: name(driver),
    values: cumulativePoints(rounds, byDriver(driver.driverId)),
  }));
  const photo = driverPhotos[driverId];

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <QueryState query={standings}>
          {standing ? (
            <>
              <PageHeader
                title={name(standing.Driver)}
                stats={[
                  {
                    label: `${season} Position`,
                    value: standing.position ?? '-',
                  },
                  { label: 'Points', value: standing.points },
                  { label: 'Wins', value: standing.wins },
                ]}
              />
              <Panel title="Profile">
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  {photo && <img src={photo} alt="" width={120} />}
                  <div>
                    <p>
                      {team && (
                        <Link
                          className={styles.link}
                          to={`/teams/${team.constructorId}`}
                        >
                          {team.name}
                        </Link>
                      )}
                    </p>
                    <p>
                      #{standing.Driver.permanentNumber ?? '--'} ·{' '}
                      {standing.Driver.nationality}
                    </p>
                  </div>
                </div>
              </Panel>

              <QueryState query={results}>
                <Panel title="Season in numbers">
                  <StatGrid
                    stats={[
                      { label: 'Races', value: entries.length },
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

                <Panel title="Points progression">
                  <PointsChart rounds={rounds} series={series} />
                </Panel>

                {comparisons.map((c) => (
                  <Panel
                    key={c.teammate.driverId}
                    title={`vs ${name(c.teammate)} (${c.races} races together)`}
                  >
                    <StatGrid
                      stats={[
                        {
                          label: 'Finished ahead',
                          value: c.finishedAhead.join(' – '),
                        },
                        {
                          label: 'Started ahead',
                          value: c.startedAhead.join(' – '),
                        },
                        { label: 'Points', value: c.points.join(' – ') },
                      ]}
                    />
                    <p>
                      <Link
                        className={styles.link}
                        to={`/drivers/${c.teammate.driverId}`}
                      >
                        View {name(c.teammate)}
                      </Link>
                    </p>
                  </Panel>
                ))}

                <Panel title="Results">
                  <div className={styles.scroll}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Race</th>
                          <th>Grid</th>
                          <th>Finish</th>
                          <th>Sprint</th>
                          <th>Points</th>
                        </tr>
                      </thead>
                      <tbody>
                        {entries.map(({ round, result, sprint }) => (
                          <tr key={round.round}>
                            <td>
                              <Link to={`/race/${round.round}`}>
                                {round.raceName}
                              </Link>
                            </td>
                            <td>{result.grid === '0' ? 'Pit' : result.grid}</td>
                            <td>
                              {/^\d+$/.test(result.positionText)
                                ? `P${result.position}`
                                : result.status}
                            </td>
                            <td>{sprint ? `P${sprint.position}` : ''}</td>
                            <td>
                              {Number(result.points) +
                                Number(sprint?.points ?? 0)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
              </QueryState>
            </>
          ) : (
            <Typography variant="h5" sx={{ color: '#fff' }}>
              No driver called “{driverId}” has raced in {season}.
            </Typography>
          )}
        </QueryState>
      </Container>
    </div>
  );
};

export default DriverDetailPage;
