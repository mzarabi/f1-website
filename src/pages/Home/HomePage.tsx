import { Container } from '@mui/material';
import { Link } from 'react-router-dom';
import FeatureCard from '../../components/FeatureCard/FeatureCard';
import QueryState from '../../components/QueryState/QueryState';
import SeasonRecap from '../../components/SeasonRecap/SeasonRecap';
import { Panel } from '../../components/StatGrid/StatGrid';
import layout from '../../components/StatGrid/StatGrid.module.css';
import { getTeam } from '../../data/teams';
import {
  useConstructorStandings,
  useDriverStandings,
  useLatestRace,
  useSchedule,
} from '../../hooks/queries';
import { useDriverPhoto } from '../../hooks/useDriverPhoto';
import type { Race } from '../../types/f1';
import {
  formatCountdown,
  formatShortDateTime,
  formatWeekday,
  toDate,
} from '../../utils/date';
import {
  findNextRace,
  formatResultTime,
  getSessions,
  hasSprint,
} from '../../utils/race';
import styles from './HomePage.module.css';
import {
  FeatureCardSkeleton,
  NextRaceSkeleton,
  RowsSkeleton,
  TextSkeleton,
} from '../../components/Skeleton/layouts';
import sharedStyles from '../../styles/shared.module.css';

const NextRace = ({ race }: { race: Race }) => (
  <Link to={`/race/${race.round}`} className={styles.next}>
    <div>
      <p className={styles.kicker}>
        Next up · Round {race.round}
        {hasSprint(race) && ' · Sprint weekend'}
      </p>
      <h2>{race.raceName}</h2>
      <p>
        {race.Circuit.Location.locality}, {race.Circuit.Location.country}
      </p>
    </div>
    <ul>
      {getSessions(race)
        .filter((session) => toDate(session) > new Date())
        .map((session) => (
          <li key={session.key}>
            <strong>{session.label}</strong>
            {formatWeekday(session)} · {formatShortDateTime(session)}
          </li>
        ))}
    </ul>
    <span className={styles.countdown}>{formatCountdown(race)}</span>
  </Link>
);

const HomePage = () => {
  const schedule = useSchedule();
  const drivers = useDriverStandings();
  const constructors = useConstructorStandings();
  const latest = useLatestRace();

  const nextRace = findNextRace(schedule.data?.items ?? []);
  const season = drivers.data?.season;
  const seasonOver =
    (season !== undefined && season < new Date().getFullYear()) ||
    (schedule.data !== undefined && !nextRace);
  const title = seasonOver ? 'Champion' : 'Leader';

  const driver = drivers.data?.items[0];
  const constructor = constructors.data?.items[0];
  const latestRace = latest.data?.items[0];
  const { photo, isLoading: photoLoading } = useDriverPhoto(driver?.Driver);
  const team = driver?.Constructors[0];
  const winningTeam = constructor?.Constructor;

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <header className={sharedStyles.header}>
          <h1>{drivers.isPending ? <TextSkeleton /> : season} Season</h1>
          {seasonOver && <span className={styles.status}>Season complete</span>}
        </header>

        {schedule.isPending && <NextRaceSkeleton />}
        {nextRace && <NextRace race={nextRace} />}

        <QueryState
          query={[drivers, constructors]}
          skeleton={
            <div className={styles.leaders}>
              <FeatureCardSkeleton variant="portrait" />
              <FeatureCardSkeleton variant="car" />
            </div>
          }
        >
          <div className={styles.leaders}>
            {driver && (
              <FeatureCard
                variant="portrait"
                to={`/drivers/${driver.Driver.driverId}`}
                label={`Drivers’ ${title}`}
                title={`${driver.Driver.givenName} ${driver.Driver.familyName}`}
                meta={`${team?.name} · ${driver.wins} wins`}
                points={driver.points}
                color={getTeam(team?.constructorId).color}
                image={photo}
                imageLoading={photoLoading}
              />
            )}
            {constructor && winningTeam && (
              <FeatureCard
                variant="car"
                to={`/teams/${winningTeam.constructorId}`}
                label={`Constructors’ ${title}`}
                title={winningTeam.name}
                meta={`${constructor.wins} wins`}
                points={constructor.points}
                color={getTeam(winningTeam.constructorId).color}
                image={getTeam(winningTeam.constructorId).photo}
              />
            )}
          </div>
        </QueryState>

        <div className={layout.split}>
          <Panel title="Title fight">
            <SeasonRecap />
          </Panel>

          {/* Matches the chart panel's height. */}
          <div className={layout.fill}>
            <Panel title={latestRace?.raceName ?? 'Latest race'}>
              <QueryState query={latest} skeleton={<RowsSkeleton rows={10} />}>
                {latestRace ? (
                  <>
                    <ol className={styles.results}>
                      {latestRace.Results.slice(0, 10).map((result) => (
                        <li key={result.Driver.driverId}>
                          <span>{result.position}</span>
                          <Link
                            to={`/drivers/${result.Driver.driverId}`}
                            style={{
                              borderColor: getTeam(
                                result.Constructor.constructorId
                              ).color,
                            }}
                          >
                            {result.Driver.givenName} {result.Driver.familyName}
                          </Link>
                          <span>{formatResultTime(result)}</span>
                        </li>
                      ))}
                    </ol>
                    {/* Race pages only cover the calendar's season. */}
                    {latest.data?.season === schedule.data?.season && (
                      <Link
                        className={layout.link}
                        to={`/race/${latestRace.round}`}
                      >
                        Full results
                      </Link>
                    )}
                  </>
                ) : (
                  <p>No race results yet.</p>
                )}
              </QueryState>
            </Panel>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default HomePage;
