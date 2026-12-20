import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Typography } from '@mui/material';
import CircuitMap from '../../components/CircuitMap/CircuitMap';
import QueryState from '../../components/QueryState/QueryState';
import StatGrid, { Panel } from '../../components/StatGrid/StatGrid';
import tables from '../../components/StatGrid/StatGrid.module.css';
import TyreStrategy from '../../components/TyreStrategy/TyreStrategy';
import { OPENF1_FIRST_SEASON } from '../../api/openf1';
import { getTeam } from '../../data/teams';
import {
  usePole,
  useRaceResult,
  useSchedule,
  useSprintResult,
} from '../../hooks/queries';
import type { Result } from '../../types/f1';
import { formatCountdown, formatLongDateTime, toDate } from '../../utils/date';
import {
  formatResultTime,
  getRaceStatus,
  getSessions,
  hasSprint,
} from '../../utils/race';
import styles from './RaceDetailPage.module.css';
import {
  BlockSkeleton,
  RaceSkeleton,
  RowsSkeleton,
  TyreSkeleton,
} from '../../components/Skeleton/layouts';
import sharedStyles from '../../styles/shared.module.css';

const ResultsTable = ({ results }: { results: Result[] }) => (
  <div className={tables.scroll}>
    <table className={`${tables.table} ${styles.results}`}>
      <thead>
        <tr>
          <th>Pos</th>
          <th>Driver</th>
          <th>Team</th>
          <th>Grid</th>
          <th>Time</th>
          <th>Pts</th>
        </tr>
      </thead>
      <tbody>
        {results.map(({ Driver, Constructor, ...result }) => (
          <tr key={Driver.driverId}>
            <td>{result.position}</td>
            <td>
              <Link to={`/drivers/${Driver.driverId}`}>
                {Driver.givenName} {Driver.familyName}
              </Link>
            </td>
            <td>
              <span
                className={styles.team}
                style={{
                  borderColor: getTeam(Constructor.constructorId).color,
                }}
              >
                {Constructor.name.replace(' F1 Team', '')}
              </span>
            </td>
            <td>{result.grid === '0' ? 'Pit' : result.grid}</td>
            <td>{formatResultTime(result)}</td>
            <td>{result.points}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const RaceDetailPage = () => {
  const { round = '' } = useParams<{ round: string }>();
  const schedule = useSchedule();
  const races = schedule.data?.items ?? [];
  const race = races.find((r) => r.round === round);
  const status = race && getRaceStatus(race, races);
  const result = useRaceResult(schedule.data?.season, round, status === 'past');
  const results = result.data?.Results;

  const [session, setSession] = useState<'race' | 'sprint'>('race');
  const sprintPast = status === 'past' && !!race && hasSprint(race);
  const showSprint = sprintPast && session === 'sprint';
  const sprint = useSprintResult(schedule.data?.season, round, sprintPast);

  const qualified =
    status === 'past' ||
    (!!race?.Qualifying && toDate(race.Qualifying) < new Date());
  const pole = usePole(schedule.data?.season, round, qualified);

  // These are disabled until their session has been run, so not "pending".
  const highlightsLoading =
    result.isLoading || sprint.isLoading || pole.isLoading;
  const shownResults = showSprint ? sprint.data : results;
  const shownSession = showSprint ? race?.Sprint : race;

  const highlights = [
    { label: 'Race winner', driver: results?.[0]?.Driver },
    { label: 'Sprint winner', driver: sprint.data?.[0]?.Driver },
    { label: 'Pole', driver: pole.data?.Driver },
  ].flatMap(({ label, driver }) =>
    driver ? [{ label, value: driver.familyName }] : []
  );

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Link to="/schedule" className={styles.back}>
          ← Calendar
        </Link>

        <QueryState query={schedule} skeleton={<RaceSkeleton />}>
          {race ? (
            <>
              <header className={styles.hero}>
                <div>
                  <p className={styles.kicker}>
                    Round {race.round}
                    {hasSprint(race) && ' · Sprint weekend'}
                  </p>
                  <h1>{race.raceName}</h1>
                  <p className={styles.circuit}>
                    {race.Circuit.circuitName} ·{' '}
                    {race.Circuit.Location.locality},{' '}
                    {race.Circuit.Location.country}
                  </p>

                  {status !== 'past' && (
                    <p className={styles.countdown}>{formatCountdown(race)}</p>
                  )}
                  {highlightsLoading ? (
                    <BlockSkeleton height={75} />
                  ) : (
                    highlights.length > 0 && <StatGrid stats={highlights} />
                  )}
                </div>

                <CircuitMap
                  key={race.Circuit.circuitId}
                  circuit={race.Circuit}
                />
              </header>

              <div className={status === 'past' ? tables.split : undefined}>
                {status === 'past' && (
                  <Panel title={sprintPast ? 'Results' : 'Race results'}>
                    {sprintPast && (
                      <div
                        className={`${sharedStyles.views} ${styles.toggle}`}
                        role="group"
                        aria-label="Choose session"
                      >
                        {(['race', 'sprint'] as const).map((id) => (
                          <button
                            key={id}
                            type="button"
                            aria-pressed={session === id}
                            onClick={() => setSession(id)}
                          >
                            {id === 'race' ? 'Race' : 'Sprint'}
                          </button>
                        ))}
                      </div>
                    )}
                    <QueryState
                      query={showSprint ? sprint : result}
                      skeleton={<RowsSkeleton rows={20} />}
                    >
                      {shownResults?.length ? (
                        <ResultsTable results={shownResults} />
                      ) : (
                        <p>Results haven’t been published yet.</p>
                      )}
                    </QueryState>
                  </Panel>
                )}

                {/* The wrapper stops the panel stretching to the table's height. */}
                <div>
                  <Panel title="Weekend schedule">
                    <ul className={styles.sessions}>
                      {getSessions(race).map((session) => (
                        <li key={session.key}>
                          <strong>{session.label}</strong>
                          <span>{formatLongDateTime(session)}</span>
                        </li>
                      ))}
                    </ul>
                  </Panel>
                </div>
              </div>

              {Number(race.season) >= OPENF1_FIRST_SEASON &&
                (showSprint ? sprint : result).isLoading && (
                  <Panel title="Tyre strategy">
                    <TyreSkeleton />
                  </Panel>
                )}

              {Number(race.season) >= OPENF1_FIRST_SEASON &&
                shownSession &&
                !!shownResults?.length && (
                  <Panel
                    title={`Tyre strategy${showSprint ? ' · Sprint' : ''}`}
                  >
                    <TyreStrategy
                      season={Number(race.season)}
                      type={showSprint ? 'Sprint' : 'Race'}
                      start={toDate(shownSession)}
                      results={shownResults}
                    />
                  </Panel>
                )}
            </>
          ) : (
            <Typography variant="h5" sx={{ color: '#fff' }}>
              There is no round {round} on this calendar.
            </Typography>
          )}
        </QueryState>
      </Container>
    </div>
  );
};

export default RaceDetailPage;
