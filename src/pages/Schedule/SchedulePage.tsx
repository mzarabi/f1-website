import { Container } from '@mui/material';
import { Link } from 'react-router-dom';
import QueryState from '../../components/QueryState/QueryState';
import { getTeam } from '../../data/teams';
import { useSchedule, useWinners } from '../../hooks/queries';
import { formatDateRange } from '../../utils/date';
import { getRaceStatus, hasSprint } from '../../utils/race';
import styles from './SchedulePage.module.css';
import {
  ScheduleSkeleton,
  TextSkeleton,
} from '../../components/Skeleton/layouts';
import sharedStyles from '../../styles/shared.module.css';

const SchedulePage = () => {
  const schedule = useSchedule();
  const season = schedule.data?.season;
  const races = schedule.data?.items ?? [];
  const { data: winners, isLoading: winnersLoading } = useWinners(season);

  const completed = races.filter(
    (race) => getRaceStatus(race, races) === 'past'
  ).length;

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <header className={sharedStyles.header}>
          <h1>Calendar {schedule.isPending ? <TextSkeleton /> : season}</h1>
          {races.length > 0 && (
            <span className={styles.progress}>
              {completed} of {races.length} races completed
            </span>
          )}
        </header>

        <QueryState query={schedule} skeleton={<ScheduleSkeleton />}>
          <div className={styles.grid}>
            {races.map((race) => {
              const status = getRaceStatus(race, races);
              const winner = winners?.find((w) => w.round === race.round)
                ?.Results[0];

              return (
                <Link
                  key={race.round}
                  to={`/race/${race.round}`}
                  className={`${styles.card} ${status === 'next' ? styles.next : ''}`}
                >
                  <div className={styles.topRow}>
                    <span>Round {race.round}</span>
                    {status === 'next' && (
                      <span className={styles.nextPill}>Next up</span>
                    )}
                    {hasSprint(race) && (
                      <span className={styles.sprintPill}>Sprint</span>
                    )}
                  </div>

                  <div className={styles.track}>
                    <img
                      src={`/assets/circuits/${race.Circuit.circuitId}-outline.webp`}
                      alt=""
                      loading="lazy"
                      // Some circuits have no map; keep the space empty.
                      onError={(e) => {
                        e.currentTarget.style.visibility = 'hidden';
                      }}
                    />
                  </div>

                  <p className={styles.date}>
                    {formatDateRange(race.FirstPractice ?? race, race)}
                  </p>
                  <h2>{race.raceName.replace(' Grand Prix', ' GP')}</h2>
                  <p className={styles.location}>
                    {race.Circuit.Location.locality},{' '}
                    {race.Circuit.Location.country}
                  </p>

                  {winnersLoading && status === 'past' && (
                    <p className={styles.winner}>
                      <span>Winner</span>
                      <TextSkeleton width="60%" />
                    </p>
                  )}
                  {winner && (
                    <p
                      className={styles.winner}
                      style={{
                        borderColor: getTeam(winner.Constructor.constructorId)
                          .color,
                      }}
                    >
                      <span>Winner</span>
                      {winner.Driver.givenName} {winner.Driver.familyName}
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        </QueryState>
      </Container>
    </div>
  );
};

export default SchedulePage;
