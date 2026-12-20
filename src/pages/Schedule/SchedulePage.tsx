import { Container, Typography, Grid, Box, Paper } from '@mui/material';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader/PageHeader';
import QueryState from '../../components/QueryState/QueryState';
import { useSchedule, useWinners } from '../../hooks/queries';
import { formatLongDate, formatShortDate } from '../../utils/date';
import { getRaceStatus, hasSprint } from '../../utils/race';
import styles from './SchedulePage.module.css';
import sharedStyles from '../../styles/shared.module.css';

const STATUS = {
  past: { label: 'Completed', card: styles.racePast, pill: styles.statusPast },
  next: { label: 'Next Up', card: styles.raceNext, pill: styles.statusNext },
  future: {
    label: 'Upcoming',
    card: styles.raceFuture,
    pill: styles.statusFuture,
  },
};

const SchedulePage = () => {
  const schedule = useSchedule();
  const season = schedule.data?.season;
  const races = schedule.data?.items ?? [];
  const { data: winners } = useWinners(season);

  const completed = races.filter(
    (race) => getRaceStatus(race, races) === 'past'
  ).length;

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <PageHeader
          title={`${season ?? ''} Race Calendar`}
          stats={[
            { label: 'Total Races', value: races.length },
            { label: 'Completed', value: completed },
            { label: 'To Go', value: races.length - completed },
          ]}
        />

        <QueryState query={schedule}>
          <Grid container spacing={3}>
            {races.map((race) => {
              const status = STATUS[getRaceStatus(race, races)];
              const winner = winners?.find((w) => w.round === race.round)
                ?.Results[0]?.Driver;

              return (
                <Grid item xs={12} sm={6} md={4} key={race.round}>
                  <Paper
                    component={Link}
                    to={`/race/${race.round}`}
                    className={`${styles.raceCard} ${status.card}`}
                    elevation={0}
                  >
                    <Box className={styles.cardTopRow}>
                      <Typography className={styles.roundTag}>
                        Round {race.round}
                      </Typography>
                      <Typography
                        className={`${styles.statusPill} ${status.pill}`}
                      >
                        {status.label}
                      </Typography>
                    </Box>

                    <Typography variant="h4" className={styles.raceName}>
                      {race.raceName}
                    </Typography>
                    <Typography variant="h6" className={styles.circuitName}>
                      {race.Circuit.circuitName}
                    </Typography>
                    <Typography variant="body1" className={styles.location}>
                      {race.Circuit.Location.locality},{' '}
                      {race.Circuit.Location.country}
                    </Typography>

                    <Box className={styles.metaRow}>
                      <Typography className={styles.metaItem}>
                        {formatShortDate(race)}
                      </Typography>
                      {hasSprint(race) && (
                        <Typography className={styles.metaItem}>
                          Sprint Weekend
                        </Typography>
                      )}
                    </Box>

                    {winner && (
                      <Box className={styles.winnerInfo}>
                        <Typography className={styles.winnerLabel}>
                          Race Winner
                        </Typography>
                        <Typography className={styles.winnerName}>
                          {winner.givenName} {winner.familyName}
                        </Typography>
                      </Box>
                    )}

                    <Box className={styles.raceMainDate}>
                      <Typography
                        variant="body2"
                        className={styles.sessionLabel}
                      >
                        Weekend Window
                      </Typography>
                      <Typography
                        variant="body1"
                        className={styles.sessionTime}
                      >
                        {race.FirstPractice &&
                          `${formatLongDate(race.FirstPractice)} - `}
                        {formatLongDate(race)}
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        </QueryState>
      </Container>
    </div>
  );
};

export default SchedulePage;
