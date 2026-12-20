import { useParams, Link } from 'react-router-dom';
import { Container, Typography, Box, Paper, Grid, Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import QueryState from '../../components/QueryState/QueryState';
import ResultsList from '../../components/ResultsList/ResultsList';
import { useRaceResult, useSchedule } from '../../hooks/queries';
import { formatLongDateTime } from '../../utils/date';
import { getRaceStatus, getSessions } from '../../utils/race';
import styles from './RaceDetailPage.module.css';
import sharedStyles from '../../styles/shared.module.css';

const CARD_CLASS = {
  past: styles.racePast,
  next: styles.raceNext,
  future: styles.raceFuture,
};

const RaceDetailPage = () => {
  const { round = '' } = useParams<{ round: string }>();
  const schedule = useSchedule();
  const races = schedule.data?.items ?? [];
  const race = races.find((r) => r.round === round);
  const status = race && getRaceStatus(race, races);
  const { data: result } = useRaceResult(
    schedule.data?.season,
    round,
    status === 'past'
  );

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Button
          component={Link}
          to="/schedule"
          startIcon={<ArrowBackIcon />}
          className={styles.backButton}
        >
          Back to Schedule
        </Button>

        <QueryState query={schedule}>
          {race && status ? (
            <Paper className={`${styles.raceDetailCard} ${CARD_CLASS[status]}`}>
              <Box className={styles.raceHeader}>
                <Typography variant="h2" className={styles.raceName}>
                  {race.raceName}
                </Typography>
                <Typography variant="h4" className={styles.circuitName}>
                  {race.Circuit.circuitName}
                </Typography>
                <Typography variant="h6" className={styles.location}>
                  {race.Circuit.Location.locality},{' '}
                  {race.Circuit.Location.country}
                </Typography>
              </Box>

              <Grid
                container
                spacing={4}
                className={styles.raceContentContainer}
              >
                <Grid item xs={12} md={6}>
                  <Typography variant="h4" className={styles.sectionTitle}>
                    Race Weekend Schedule
                  </Typography>

                  <Box className={styles.sessionsListContainer}>
                    {getSessions(race).map((session) => (
                      <Paper
                        key={session.key}
                        className={`${styles.sessionCard} ${session.key === 'race' ? styles.raceSession : ''}`}
                      >
                        <Typography
                          variant="h6"
                          className={styles.sessionTitle}
                        >
                          {session.label}
                        </Typography>
                        <Typography className={styles.sessionDate}>
                          {formatLongDateTime(session)}
                        </Typography>
                      </Paper>
                    ))}
                  </Box>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="h4" className={styles.sectionTitle}>
                    Circuit Information
                  </Typography>

                  <Box className={styles.circuitMapContainer}>
                    <img
                      key={race.Circuit.circuitId}
                      src={`/assets/circuits/${race.Circuit.circuitId}.png`}
                      alt={`${race.Circuit.circuitName} layout`}
                      className={styles.circuitMap}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </Box>
                </Grid>
              </Grid>

              {result && (
                <Box mt={4}>
                  <Typography variant="h4" className={styles.sectionTitle}>
                    Race Results
                  </Typography>
                  <ResultsList results={result.Results} />
                </Box>
              )}
            </Paper>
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
