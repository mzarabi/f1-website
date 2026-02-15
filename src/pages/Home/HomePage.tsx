import React from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  CircularProgress,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useDriverStandings } from '../../hooks/useDriverStandings';
import { useConstructorStandings } from '../../hooks/useConstructorStandings';
import { useNextRace } from '../../hooks/useNextRace';
import { useRaceResults } from '../../hooks/useRaceResults';
import { teamColors } from '../../utils/teamColors';
import styles from './HomePage.module.css';
import sharedStyles from '../../styles/shared.module.css';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    data: driverStandingsData,
    isLoading: isDriverLoading,
    error: driverError,
  } = useDriverStandings();
  const {
    data: constructorStandingsData,
    isLoading: isConstructorLoading,
    error: constructorError,
  } = useConstructorStandings();
  const {
    data: nextRace,
    isLoading: isRaceLoading,
    error: raceError,
  } = useNextRace();
  const {
    data: raceResults,
    isLoading: isResultsLoading,
    error: resultsError,
  } = useRaceResults();

  const driverStandings = driverStandingsData?.standings;
  const constructorStandings = constructorStandingsData?.standings;
  const standingsSeason =
    driverStandingsData?.season || constructorStandingsData?.season;

  const isLoading =
    isDriverLoading ||
    isConstructorLoading ||
    isRaceLoading ||
    isResultsLoading;
  const hasError = driverError || constructorError || raceError || resultsError;

  const formatSessionDay = (date: string, time: string) => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }).format(new Date(`${date}T${time}`));
  };

  const formatSessionTime = (date: string, time: string) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }).format(new Date(`${date}T${time}`));
  };

  const getCountdownText = (date: string, time: string) => {
    const raceDate = new Date(`${date}T${time}`);
    const daysDiff = Math.ceil(
      (raceDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );

    if (daysDiff <= 0) return 'Today';
    if (daysDiff === 1) return 'In 1 day';
    return `In ${daysDiff} days`;
  };

  const getUpcomingSessions = () => {
    if (!nextRace) return [];

    const sessions = [
      {
        key: 'fp1',
        label: 'Practice 1',
        date: nextRace.FirstPractice?.date,
        time: nextRace.FirstPractice?.time,
      },
      {
        key: 'fp2',
        label: 'Practice 2',
        date: nextRace.SecondPractice?.date,
        time: nextRace.SecondPractice?.time,
      },
      {
        key: 'fp3',
        label: 'Practice 3',
        date: nextRace.ThirdPractice?.date,
        time: nextRace.ThirdPractice?.time,
      },
      {
        key: 'sq',
        label: 'Sprint Qualifying',
        date: nextRace.SprintQualifying?.date,
        time: nextRace.SprintQualifying?.time,
      },
      {
        key: 'sprint',
        label: 'Sprint',
        date: nextRace.Sprint?.date,
        time: nextRace.Sprint?.time,
      },
      {
        key: 'qualifying',
        label: 'Qualifying',
        date: nextRace.Qualifying?.date,
        time: nextRace.Qualifying?.time,
      },
      {
        key: 'race',
        label: 'Race',
        date: nextRace.date,
        time: nextRace.time,
      },
    ];

    return sessions.filter((session) => session.date && session.time);
  };

  const hexToRgb = (hex: string): string => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return '255, 255, 255';
    return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
  };

  const goToStandings = () => {
    navigate('/standings');
  };

  const goToRace = (round: string) => {
    navigate(`/race/${round}`);
  };

  // Check if we're showing previous season data (season hasn't started yet)
  const currentYear = new Date().getFullYear();
  const isPreSeason =
    standingsSeason && parseInt(standingsSeason) < currentYear;

  if (isLoading) {
    return (
      <div className={sharedStyles.pageBackground}>
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="60vh"
        >
          <CircularProgress sx={{ color: '#ff1801' }} />
        </Box>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className={sharedStyles.pageBackground}>
        <Container maxWidth="xl">
          <Box sx={{ textAlign: 'center', mt: 8 }}>
            <Typography variant="h4" sx={{ color: '#fff', mb: 2 }}>
              Unable to load F1 data
            </Typography>
            <Typography variant="body1" sx={{ color: '#999' }}>
              Please try again later or check your internet connection.
            </Typography>
          </Box>
        </Container>
      </div>
    );
  }

  if (
    !driverStandings ||
    !constructorStandings ||
    driverStandings.length === 0 ||
    constructorStandings.length === 0
  ) {
    return (
      <div className={sharedStyles.pageBackground}>
        <Container maxWidth="xl">
          <Box sx={{ textAlign: 'center', mt: 8 }}>
            <Typography variant="h4" sx={{ color: '#fff', mb: 2 }}>
              No standings data available
            </Typography>
            <Typography variant="body1" sx={{ color: '#999' }}>
              Standings data is not yet available for this season.
            </Typography>
          </Box>
        </Container>
      </div>
    );
  }

  const driverLeader = driverStandings[0];
  const constructorLeader = constructorStandings[0];
  const driverTeamColor =
    teamColors[driverLeader.Constructors[0]?.name] || '#ff1801';
  const constructorTeamColor =
    teamColors[constructorLeader.Constructor.name] || '#ff1801';
  const championshipHeading =
    isPreSeason && standingsSeason
      ? `${standingsSeason} Championship Results`
      : `${currentYear} Championship`;
  const upcomingSessions = getUpcomingSessions();

  return (
    <div className={sharedStyles.pageBackground}>
      <Box className={styles.hero}>
        <Container maxWidth="xl">
          <Box className={styles.pageHero}>
            <Typography variant="overline" className={styles.heroKicker}>
              FIA Formula 1 World Championship
            </Typography>
            <Typography variant="h2" className={styles.heroTitle}>
              Championship Overview
            </Typography>

            <Grid
              container
              spacing={2}
              className={styles.heroStatGrid}
              sx={{ m: 0, width: '100%' }}
            >
              <Grid item xs={12} md={4}>
                <Box
                  className={`${styles.heroStatCard} ${styles.heroNextUpCard}`}
                  onClick={() => nextRace && goToRace(nextRace.round)}
                >
                  <Typography className={styles.heroCardLabel}>
                    Next Up
                  </Typography>
                  <Typography className={styles.heroCardTitle}>
                    {nextRace ? nextRace.raceName : 'No upcoming races'}
                  </Typography>
                  <Typography className={styles.heroCardMeta}>
                    {nextRace
                      ? `${nextRace.Circuit.Location.locality}, ${nextRace.Circuit.Location.country}`
                      : 'Season complete'}
                  </Typography>
                  {nextRace && (
                    <Typography
                      component="span"
                      className={styles.heroCardPill}
                    >
                      {getCountdownText(nextRace.date, nextRace.time)}
                    </Typography>
                  )}
                </Box>
              </Grid>

              <Grid item xs={12} md={4}>
                <Box
                  className={`${styles.heroStatCard} ${styles.heroChampionCard}`}
                  onClick={goToStandings}
                >
                  <Typography className={styles.heroCardLabel}>
                    Driver Champion
                  </Typography>
                  <Typography className={styles.heroCardTitle}>
                    {driverLeader.Driver.givenName}{' '}
                    {driverLeader.Driver.familyName}
                  </Typography>
                  <Typography className={styles.heroCardMeta}>
                    {driverLeader.Constructors[0]?.name}
                  </Typography>
                  <Typography
                    className={styles.heroCardPoints}
                    style={{ color: driverTeamColor }}
                  >
                    {driverLeader.points} PTS
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} md={4}>
                <Box
                  className={`${styles.heroStatCard} ${styles.heroChampionCard}`}
                  onClick={goToStandings}
                >
                  <Typography className={styles.heroCardLabel}>
                    Constructor Champion
                  </Typography>
                  <Typography className={styles.heroCardTitle}>
                    {constructorLeader.Constructor.name}
                  </Typography>
                  <Typography className={styles.heroCardMeta}>
                    {constructorLeader.Constructor.nationality}
                  </Typography>
                  <Typography
                    className={styles.heroCardPoints}
                    style={{ color: constructorTeamColor }}
                  >
                    {constructorLeader.points} PTS
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6} className={styles.heroMainContent}>
              <Box className={styles.heroTextContent}>
                <Typography variant="h6" className={styles.raceLabel}>
                  {nextRace ? 'Weekend Timeline' : championshipHeading}
                </Typography>
                <Typography variant="h3" className={styles.raceName}>
                  {nextRace ? nextRace.raceName : 'No upcoming races'}
                </Typography>
                <Typography variant="body1" className={styles.raceLocation}>
                  {nextRace
                    ? `${nextRace.Circuit.Location.locality}, ${nextRace.Circuit.Location.country}`
                    : 'The season has concluded'}
                </Typography>

                {nextRace ? (
                  <Box className={styles.raceTimes}>
                    <Box className={styles.timelineMetaRow}>
                      <Typography className={styles.timelineMetaItem}>
                        Round {nextRace.round}
                      </Typography>
                      {(nextRace.Sprint || nextRace.SprintQualifying) && (
                        <Typography className={styles.timelineMetaItem}>
                          Sprint Weekend
                        </Typography>
                      )}
                      <Typography className={styles.timelineMetaItem}>
                        {Intl.DateTimeFormat().resolvedOptions().timeZone}
                      </Typography>
                    </Box>

                    {upcomingSessions.map((session, index) => (
                      <Box
                        key={session.key}
                        className={`${styles.sessionRow} ${index === 0 ? styles.nextSessionRow : ''}`}
                      >
                        <Typography
                          variant="body2"
                          className={styles.timeLabel}
                        >
                          {session.label}
                        </Typography>
                        <Typography className={styles.sessionDayChip}>
                          {formatSessionDay(session.date!, session.time!)}
                        </Typography>
                        <Typography variant="body2" className={styles.raceDate}>
                          {formatSessionTime(session.date!, session.time!)}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                ) : null}
              </Box>
            </Grid>
            <Grid item xs={12} md={6} className={styles.heroMainContent}>
              <Box className={styles.heroTextContent}>
                {raceResults ? (
                  <>
                    <Typography variant="h6" className={styles.raceLabel}>
                      {isPreSeason && standingsSeason
                        ? `${standingsSeason} Final Race Results`
                        : 'Latest Race Results'}
                    </Typography>
                    <Typography variant="h3" className={styles.raceName}>
                      {raceResults.raceName}
                    </Typography>
                    <div className={styles.resultsList}>
                      {raceResults.Results.slice(0, 10).map((result) => (
                        <div
                          key={result.position}
                          className={styles.resultItem}
                          style={{
                            borderLeft: `4px solid ${teamColors[result.Constructor.name] || '#ff1801'}`,
                          }}
                        >
                          <Typography variant="h6" className={styles.position}>
                            {result.position}
                          </Typography>
                          <Typography variant="body1" className={styles.name}>
                            {result.Driver.givenName} {result.Driver.familyName}
                          </Typography>
                          <Typography variant="body1" className={styles.time}>
                            {result.Time?.time || 'DNF'}
                          </Typography>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <Box sx={{ textAlign: 'center', mt: 4 }}>
                    <Typography variant="h5" sx={{ color: '#fff' }}>
                      No race results available yet
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#999', mt: 1 }}>
                      Check back after the first race of the season
                    </Typography>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </div>
  );
};

export default HomePage;
