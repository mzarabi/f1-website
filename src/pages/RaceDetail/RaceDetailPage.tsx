import { useParams, Link } from 'react-router-dom';
import { Container, Typography } from '@mui/material';
import QueryState from '../../components/QueryState/QueryState';
import StatGrid, { Panel } from '../../components/StatGrid/StatGrid';
import tables from '../../components/StatGrid/StatGrid.module.css';
import { getTeam } from '../../data/teams';
import { useRaceResult, useSchedule } from '../../hooks/queries';
import type { Result } from '../../types/f1';
import { formatCountdown, formatLongDateTime } from '../../utils/date';
import {
  formatResultTime,
  getRaceStatus,
  getSessions,
  hasSprint,
} from '../../utils/race';
import styles from './RaceDetailPage.module.css';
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

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Link to="/schedule" className={styles.back}>
          ← Calendar
        </Link>

        <QueryState query={schedule}>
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

                  {results ? (
                    <StatGrid
                      stats={results.slice(0, 3).map(({ Driver }, i) => ({
                        label: ['Winner', 'Second', 'Third'][i],
                        value: Driver.familyName,
                      }))}
                    />
                  ) : (
                    status !== 'past' && (
                      <p className={styles.countdown}>
                        {formatCountdown(race)}
                      </p>
                    )
                  )}
                </div>

                <img
                  key={race.Circuit.circuitId}
                  className={styles.map}
                  src={`/assets/circuits/${race.Circuit.circuitId}.png`}
                  alt={`${race.Circuit.circuitName} layout`}
                  onError={(e) => {
                    e.currentTarget.style.visibility = 'hidden';
                  }}
                />
              </header>

              <div className={status === 'past' ? tables.split : undefined}>
                {status === 'past' && (
                  <Panel title="Race results">
                    <QueryState query={result}>
                      {results ? (
                        <ResultsTable results={results} />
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
