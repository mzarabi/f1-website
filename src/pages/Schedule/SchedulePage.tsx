import React from 'react';
import { Container, Typography, Grid, Box, Paper } from '@mui/material';
import { useRaceSchedule } from '../../hooks/useRaceSchedule';
import { useRaceWinners } from '../../hooks/useRaceWinners';
import { useNavigate } from 'react-router-dom';
import type { Race } from '../../services/raceService';
import styles from './SchedulePage.module.css';
import sharedStyles from '../../styles/shared.module.css';

const SchedulePage: React.FC = () => {
  const { data: races, isLoading: isScheduleLoading } = useRaceSchedule();
  const { data: raceWinners } = useRaceWinners();
  const navigate = useNavigate();

  const getRaceDateTime = (raceDate: string, raceTime: string) =>
    new Date(`${raceDate}T${raceTime}`);

  const now = new Date();
  const nextRace = races?.find(
    (race) => getRaceDateTime(race.date, race.time) > now
  );

  const getRaceStatus = (raceDate: string, raceTime: string) => {
    const now = new Date();
    const raceDateTime = getRaceDateTime(raceDate, raceTime);

    if (raceDateTime < now) {
      return 'past';
    }

    if (nextRace && raceDate === nextRace.date && raceTime === nextRace.time) {
      return 'next';
    }

    return 'future';
  };

  const formatRaceDate = (date: string) => {
    const raceDate = new Date(date);

    const localDate = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
    }).format(raceDate);

    return localDate;
  };

  const formatMonthLabel = (race: Race) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(getRaceDateTime(race.date, race.time));
  };

  const getDaysUntilRace = (raceDate: string, raceTime: string) => {
    const raceDateTime = getRaceDateTime(raceDate, raceTime);
    const daysDiff = Math.ceil(
      (raceDateTime.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );

    if (daysDiff <= 0) {
      return 'Today';
    }

    if (daysDiff === 1) {
      return 'In 1 day';
    }

    return `In ${daysDiff} days`;
  };

  // Get race winner information by round
  const getRaceWinner = (round: string) => {
    return raceWinners.find((winner) => winner.round === round);
  };

  const handleRaceClick = (round: string) => {
    navigate(`/race/${round}`);
  };

  const completedRaces =
    races?.filter((race) => getRaceDateTime(race.date, race.time) < now)
      .length || 0;
  const upcomingRaces = (races?.length || 0) - completedRaces;

  if (isScheduleLoading) {
    return (
      <div className={sharedStyles.pageBackground}>
        <Container maxWidth="xl">
          <Typography variant="h4" className={styles.loadingText}>
            Loading race schedule...
          </Typography>
        </Container>
      </div>
    );
  }

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box className={styles.heroHeader}>
          <Box>
            <Typography variant="overline" className={styles.kicker}>
              FIA Formula 1 World Championship
            </Typography>
            <Typography variant="h2" className={styles.pageTitle}>
              {new Date().getFullYear()} Race Calendar
            </Typography>
            <Typography variant="body1" className={styles.subtitle}>
              Track every round with quick race detail access and live season
              progress.
            </Typography>
          </Box>

          <Box className={styles.summaryStrip}>
            <Box className={styles.summaryItem}>
              <Typography className={styles.summaryValue}>
                {races?.length || 0}
              </Typography>
              <Typography className={styles.summaryLabel}>
                Total Races
              </Typography>
            </Box>
            <Box className={styles.summaryItem}>
              <Typography className={styles.summaryValue}>
                {completedRaces}
              </Typography>
              <Typography className={styles.summaryLabel}>Completed</Typography>
            </Box>
            <Box className={styles.summaryItem}>
              <Typography className={styles.summaryValue}>
                {upcomingRaces}
              </Typography>
              <Typography className={styles.summaryLabel}>To Go</Typography>
            </Box>
          </Box>
        </Box>

        <Grid container spacing={3}>
          {races?.map((race) => {
            const raceStatus = getRaceStatus(race.date, race.time);
            const winner =
              raceStatus === 'past' ? getRaceWinner(race.round) : null;
            const hasSprint = Boolean(race.Sprint || race.SprintQualifying);

            return (
              <Grid item xs={12} sm={6} md={4} lg={4} key={race.round}>
                <Paper
                  className={`${styles.raceCard} ${styles[`race${raceStatus.charAt(0).toUpperCase() + raceStatus.slice(1)}`]}`}
                  elevation={0}
                  onClick={() => handleRaceClick(race.round)}
                >
                  <Box className={styles.cardTopRow}>
                    <Typography className={styles.roundTag}>
                      Round {race.round}
                    </Typography>
                    <Typography
                      className={`${styles.statusPill} ${styles[`status${raceStatus.charAt(0).toUpperCase() + raceStatus.slice(1)}`]}`}
                    >
                      {raceStatus === 'past'
                        ? 'Completed'
                        : raceStatus === 'next'
                          ? 'Next Up'
                          : 'Upcoming'}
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
                      {formatMonthLabel(race)}
                    </Typography>
                    {hasSprint && (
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
                        {winner.winnerName}
                      </Typography>
                    </Box>
                  )}

                  {!winner && raceStatus !== 'past' && (
                    <Box className={styles.winnerInfo}>
                      <Typography className={styles.winnerLabel}>
                        Countdown
                      </Typography>
                      <Typography className={styles.winnerName}>
                        {getDaysUntilRace(race.date, race.time)}
                      </Typography>
                    </Box>
                  )}

                  <Box className={styles.raceMainDate}>
                    <Typography variant="body2" className={styles.sessionLabel}>
                      Weekend Window
                    </Typography>
                    <Typography variant="body1" className={styles.sessionTime}>
                      {formatRaceDate(race.FirstPractice.date)} -{' '}
                      {formatRaceDate(race.date)}
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      </Container>
    </div>
  );
};

export default SchedulePage;
