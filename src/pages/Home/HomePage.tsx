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

  const formatRaceDate = (date: string, time: string) => {
    const raceDate = new Date(`${date}T${time}`);

    const localDate = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }).format(raceDate);

    return localDate;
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

  if (!driverStandings || !constructorStandings) {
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

  return (
    <div className={sharedStyles.pageBackground}>
      <Box className={styles.hero}>
        <Container maxWidth="xl">
          <Grid container spacing={4}>
            <Grid item xs={12} md={6} className={styles.heroMainContent}>
              <Box className={styles.heroTextContent}>
                {driverStandings && driverStandings[0] && (
                  <Box
                    className={styles.currentLeader}
                    style={{
                      background: `linear-gradient(135deg, rgba(${hexToRgb(teamColors[driverStandings[0].Constructors[0]?.name] || '#ffffff')}, 0.15) 0%, rgba(${hexToRgb(teamColors[driverStandings[0].Constructors[0]?.name] || '#ffffff')}, 0.05) 100%)`,
                      borderColor: `rgba(${hexToRgb(teamColors[driverStandings[0].Constructors[0]?.name] || '#ffffff')}, 0.3)`,
                    }}
                    onClick={goToStandings}
                  >
                    <Typography variant="h6" className={styles.leaderLabel}>
                      {isPreSeason && standingsSeason
                        ? `${standingsSeason} Driver Champion`
                        : 'Driver Championship Leader'}
                    </Typography>
                    <Typography variant="h3" className={styles.leaderName}>
                      {driverStandings[0].Driver.givenName}{' '}
                      {driverStandings[0].Driver.familyName}
                    </Typography>
                    <Typography
                      variant="h4"
                      className={styles.leaderPoints}
                      style={{
                        color:
                          teamColors[
                            driverStandings[0].Constructors[0]?.name
                          ] || '#ff1801',
                      }}
                    >
                      {driverStandings[0].points} Points
                    </Typography>
                  </Box>
                )}
                {constructorStandings && constructorStandings[0] && (
                  <Box
                    className={styles.constructorLeader}
                    style={{
                      background: `linear-gradient(135deg, rgba(${hexToRgb(teamColors[constructorStandings[0].Constructor.name] || '#ffffff')}, 0.15) 0%, rgba(${hexToRgb(teamColors[constructorStandings[0].Constructor.name] || '#ffffff')}, 0.05) 100%)`,
                      borderColor: `rgba(${hexToRgb(teamColors[constructorStandings[0].Constructor.name] || '#ffffff')}, 0.3)`,
                    }}
                    onClick={goToStandings}
                  >
                    <Typography variant="h6" className={styles.leaderLabel}>
                      {isPreSeason && standingsSeason
                        ? `${standingsSeason} Constructor Champion`
                        : 'Constructor Championship Leader'}
                    </Typography>
                    <Typography variant="h3" className={styles.leaderName}>
                      {constructorStandings[0].Constructor.name}
                    </Typography>
                    <Typography
                      variant="h4"
                      className={styles.leaderPoints}
                      style={{
                        color:
                          teamColors[
                            constructorStandings[0].Constructor.name
                          ] || '#ff1801',
                      }}
                    >
                      {constructorStandings[0].points} Points
                    </Typography>
                  </Box>
                )}
                {nextRace ? (
                  <Box
                    className={styles.nextRace}
                    onClick={() => goToRace(nextRace.round)}
                  >
                    <Typography variant="h6" className={styles.raceLabel}>
                      Next up
                    </Typography>
                    <Typography variant="h3" className={styles.raceName}>
                      {nextRace.raceName}
                    </Typography>
                    <Box className={styles.raceTimes}>
                      {nextRace.FirstPractice && (
                        <Box>
                          <Typography
                            variant="body2"
                            className={styles.timeLabel}
                          >
                            Practice 1
                          </Typography>
                          <Typography variant="h4" className={styles.raceDate}>
                            {formatRaceDate(
                              nextRace.FirstPractice.date,
                              nextRace.FirstPractice.time
                            )}
                          </Typography>
                        </Box>
                      )}

                      {nextRace.SecondPractice && (
                        <Box>
                          <Typography
                            variant="body2"
                            className={styles.timeLabel}
                          >
                            Practice 2
                          </Typography>
                          <Typography variant="h4" className={styles.raceDate}>
                            {formatRaceDate(
                              nextRace.SecondPractice.date,
                              nextRace.SecondPractice.time
                            )}
                          </Typography>
                        </Box>
                      )}

                      {nextRace.ThirdPractice && (
                        <Box>
                          <Typography
                            variant="body2"
                            className={styles.timeLabel}
                          >
                            Practice 3
                          </Typography>
                          <Typography variant="h4" className={styles.raceDate}>
                            {formatRaceDate(
                              nextRace.ThirdPractice.date,
                              nextRace.ThirdPractice.time
                            )}
                          </Typography>
                        </Box>
                      )}

                      {nextRace.SprintQualifying && (
                        <Box>
                          <Typography
                            variant="body2"
                            className={styles.timeLabel}
                          >
                            Sprint Qualifying
                          </Typography>
                          <Typography variant="h4" className={styles.raceDate}>
                            {formatRaceDate(
                              nextRace.SprintQualifying.date,
                              nextRace.SprintQualifying.time
                            )}
                          </Typography>
                        </Box>
                      )}

                      {nextRace.Sprint && (
                        <Box>
                          <Typography
                            variant="body2"
                            className={styles.timeLabel}
                          >
                            Sprint
                          </Typography>
                          <Typography variant="h4" className={styles.raceDate}>
                            {formatRaceDate(
                              nextRace.Sprint.date,
                              nextRace.Sprint.time
                            )}
                          </Typography>
                        </Box>
                      )}

                      {nextRace.Qualifying && (
                        <Box>
                          <Typography
                            variant="body2"
                            className={styles.timeLabel}
                          >
                            Qualifying
                          </Typography>
                          <Typography variant="h4" className={styles.raceDate}>
                            {formatRaceDate(
                              nextRace.Qualifying.date,
                              nextRace.Qualifying.time
                            )}
                          </Typography>
                        </Box>
                      )}

                      <Box>
                        <Typography
                          variant="body2"
                          className={styles.timeLabel}
                        >
                          Race
                        </Typography>
                        <Typography variant="h4" className={styles.raceDate}>
                          {formatRaceDate(nextRace.date, nextRace.time)}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                ) : (
                  <Box className={styles.nextRace}>
                    <Typography variant="h6" className={styles.raceLabel}>
                      Next up
                    </Typography>
                    <Box sx={{ textAlign: 'center', mt: 4 }}>
                      <Typography variant="h5" sx={{ color: '#fff' }}>
                        No upcoming races
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#999', mt: 1 }}>
                        The season has concluded
                      </Typography>
                    </Box>
                  </Box>
                )}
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
