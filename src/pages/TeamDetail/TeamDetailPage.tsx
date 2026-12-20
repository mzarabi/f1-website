import { Container, Typography } from '@mui/material';
import { Link, useParams } from 'react-router-dom';
import DetailHero from '../../components/DetailHero/DetailHero';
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
import {
  DetailSkeleton,
  SeasonDetailSkeleton,
  TextSkeleton,
} from '../../components/Skeleton/layouts';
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

  const fromResults = (value: React.ReactNode) =>
    results.isPending ? <TextSkeleton /> : results.data ? value : '-';

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <QueryState
          query={standings}
          skeleton={<DetailSkeleton variant="car" />}
        >
          {standing ? (
            <>
              <DetailHero
                variant="car"
                color={getTeam(constructorId).color}
                image={
                  car
                    ? { src: car, alt: `${standing.Constructor.name} car` }
                    : undefined
                }
                kicker={`${standing.Constructor.nationality} team`}
                title={standing.Constructor.name}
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
                    label: 'Not classified',
                    value: fromResults(stats.notClassified),
                  },
                ]}
              />

              <QueryState query={results} skeleton={<SeasonDetailSkeleton />}>
                <div className={styles.split}>
                  <Panel title="Points progression by driver">
                    <PointsChart rounds={rounds} series={drivers} />
                  </Panel>

                  <Panel title="Drivers">
                    <div className={styles.driverList}>
                      {drivers.map((d) => (
                        <div key={d.id}>
                          <h3>
                            <Link
                              className={styles.link}
                              to={`/drivers/${d.id}`}
                            >
                              {d.name}
                            </Link>
                          </h3>
                          <StatGrid
                            stats={[
                              { label: 'Points', value: d.points },
                              { label: 'Wins', value: d.wins },
                              { label: 'Races', value: d.races },
                            ]}
                          />
                        </div>
                      ))}
                    </div>
                  </Panel>
                </div>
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
