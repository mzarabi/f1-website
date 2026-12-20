import { Container, Typography } from '@mui/material';
import { Link, useParams } from 'react-router-dom';
import DetailHero from '../../components/DetailHero/DetailHero';
import PointsChart from '../../components/PointsChart/PointsChart';
import QueryState from '../../components/QueryState/QueryState';
import { Panel } from '../../components/StatGrid/StatGrid';
import Versus from '../../components/Versus/Versus';
import styles from '../../components/StatGrid/StatGrid.module.css';
import { useDriverPhoto } from '../../hooks/useDriverPhoto';
import { getTeam } from '../../data/teams';
import {
  useDriverStandings,
  useSeasonResults,
  useTeamQualifying,
} from '../../hooks/queries';
import {
  byDriver,
  cumulativePoints,
  getStats,
  headToHead,
} from '../../utils/season';
import {
  DetailSkeleton,
  SeasonDetailSkeleton,
  TextSkeleton,
} from '../../components/Skeleton/layouts';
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
  // Every team they drove for, which the results have to say first.
  const teamIds = [
    ...new Set(entries.map((e) => e.result.Constructor.constructorId)),
  ];
  const { data: qualifying, isLoading: qualifyingLoading } = useTeamQualifying(
    season,
    teamIds
  );
  const comparisons = headToHead(rounds, driverId, qualifying);
  const series = [
    ...(standing ? [standing.Driver] : []),
    ...comparisons.map((c) => c.teammate),
  ].map((driver) => ({
    id: driver.driverId,
    name: name(driver),
    values: cumulativePoints(rounds, byDriver(driver.driverId)),
  }));
  const { photo, isLoading: photoLoading } = useDriverPhoto(standing?.Driver);

  const fromResults = (value: React.ReactNode) =>
    results.isPending ? <TextSkeleton /> : results.data ? value : '-';

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <QueryState
          query={standings}
          skeleton={<DetailSkeleton variant="portrait" />}
        >
          {standing ? (
            <>
              <DetailHero
                variant="portrait"
                color={getTeam(team?.constructorId).color}
                image={
                  photo ? { src: photo, alt: name(standing.Driver) } : undefined
                }
                imageLoading={photoLoading}
                kicker={
                  <>
                    {team && (
                      <>
                        <Link to={`/teams/${team.constructorId}`}>
                          {team.name}
                        </Link>
                        {' · '}
                      </>
                    )}
                    #{standing.Driver.permanentNumber ?? '--'} ·{' '}
                    {standing.Driver.nationality}
                  </>
                }
                title={name(standing.Driver)}
                stats={[
                  {
                    label: `${season} Position`,
                    value: standing.position ?? '-',
                  },
                  { label: 'Points', value: standing.points },
                  { label: 'Wins', value: standing.wins },
                  {
                    label: 'Podiums',
                    value: fromResults(stats.podiums),
                  },
                  {
                    label: 'Pole starts',
                    value: fromResults(stats.poleStarts),
                  },
                  {
                    label: 'Best finish',
                    value: fromResults(stats.best ? `P${stats.best}` : '-'),
                  },
                  {
                    label: 'Races',
                    value: fromResults(entries.length),
                  },
                  {
                    label: 'Not classified',
                    value: fromResults(stats.notClassified),
                  },
                ]}
              />

              <QueryState query={results} skeleton={<SeasonDetailSkeleton />}>
                <div className={comparisons.length ? styles.split : undefined}>
                  <Panel title="Points progression">
                    <PointsChart rounds={rounds} series={series} />
                  </Panel>

                  <div className={styles.side}>
                    {comparisons.map((c, i) => (
                      <Versus
                        key={c.teammate.driverId}
                        comparison={c}
                        driverName={standing.Driver.familyName}
                        slot={i + 1}
                        hasQualifying={qualifying !== undefined}
                        qualifyingLoading={qualifyingLoading}
                        compact={comparisons.length > 1}
                      />
                    ))}
                  </div>
                </div>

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
