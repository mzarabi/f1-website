import { Box, Container, Typography, Grid } from '@mui/material';
import { Link } from 'react-router-dom';
import QueryState from '../../components/QueryState/QueryState';
import SeasonRecap from '../../components/SeasonRecap/SeasonRecap';
import ResultsList from '../../components/ResultsList/ResultsList';
import { getTeam } from '../../data/teams';
import {
  useConstructorStandings,
  useDriverStandings,
  useLatestRace,
  useSchedule,
} from '../../hooks/queries';
import {
  formatCountdown,
  formatShortDateTime,
  formatWeekday,
  toDate,
} from '../../utils/date';
import { findNextRace, getSessions, hasSprint } from '../../utils/race';
import styles from './HomePage.module.css';
import sharedStyles from '../../styles/shared.module.css';

interface LeaderCardProps {
  label: string;
  title?: string;
  meta?: string;
  points?: string;
  teamId?: string;
  to: string;
}

const LeaderCard = ({
  label,
  title,
  meta,
  points,
  teamId,
  to,
}: LeaderCardProps) => (
  <Box
    component={Link}
    to={to}
    className={`${styles.heroStatCard} ${styles.heroChampionCard}`}
  >
    <Typography className={styles.heroCardLabel}>{label}</Typography>
    <Typography className={styles.heroCardTitle}>
      {title ?? 'No standings yet'}
    </Typography>
    <Typography className={styles.heroCardMeta}>{meta}</Typography>
    {points && (
      <Typography
        className={styles.heroCardPoints}
        style={{ color: getTeam(teamId).color ?? '#ff1801' }}
      >
        {points} PTS
      </Typography>
    )}
  </Box>
);

const HomePage = () => {
  const schedule = useSchedule();
  const drivers = useDriverStandings();
  const constructors = useConstructorStandings();
  const latest = useLatestRace();

  const nextRace = findNextRace(schedule.data?.items ?? []);
  const nextLocation =
    nextRace &&
    `${nextRace.Circuit.Location.locality}, ${nextRace.Circuit.Location.country}`;
  const upcomingSessions = nextRace
    ? getSessions(nextRace).filter((session) => toDate(session) > new Date())
    : [];

  const currentYear = new Date().getFullYear();
  const standingsSeason = drivers.data?.season;
  const isPreviousSeason =
    standingsSeason !== undefined && standingsSeason < currentYear;
  const seasonOver =
    isPreviousSeason || (schedule.data !== undefined && !nextRace);
  const title = seasonOver ? 'Champion' : 'Leader';

  const driver = drivers.data?.items[0];
  const constructor = constructors.data?.items[0];
  const latestRace = latest.data?.items[0];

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
                  component={Link}
                  to={nextRace ? `/race/${nextRace.round}` : '/schedule'}
                  className={`${styles.heroStatCard} ${styles.heroNextUpCard}`}
                >
                  <Typography className={styles.heroCardLabel}>
                    Next Up
                  </Typography>
                  <Typography className={styles.heroCardTitle}>
                    {nextRace?.raceName ??
                      (schedule.isLoading ? 'Loading…' : 'No upcoming races')}
                  </Typography>
                  <Typography className={styles.heroCardMeta}>
                    {nextLocation ??
                      (schedule.data ? 'Season complete' : undefined)}
                  </Typography>
                  {nextRace && (
                    <Typography
                      component="span"
                      className={styles.heroCardPill}
                    >
                      {formatCountdown(nextRace)}
                    </Typography>
                  )}
                </Box>
              </Grid>

              <Grid item xs={12} md={4}>
                <LeaderCard
                  label={`Driver ${title}`}
                  to={
                    driver ? `/drivers/${driver.Driver.driverId}` : '/standings'
                  }
                  title={
                    driver &&
                    `${driver.Driver.givenName} ${driver.Driver.familyName}`
                  }
                  meta={driver?.Constructors[0]?.name}
                  points={driver?.points}
                  teamId={driver?.Constructors[0]?.constructorId}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <LeaderCard
                  label={`Constructor ${title}`}
                  to={
                    constructor
                      ? `/teams/${constructor.Constructor.constructorId}`
                      : '/standings'
                  }
                  title={constructor?.Constructor.name}
                  meta={constructor?.Constructor.nationality}
                  points={constructor?.points}
                  teamId={constructor?.Constructor.constructorId}
                />
              </Grid>
            </Grid>
          </Box>

          <Grid container spacing={3}>
            <Grid
              item
              xs={12}
              md={seasonOver ? 12 : 6}
              className={styles.heroMainContent}
            >
              <Box className={styles.heroTextContent}>
                {seasonOver ? (
                  <>
                    <Typography variant="h6" className={styles.raceLabel}>
                      {standingsSeason} Championship
                    </Typography>
                    <Typography variant="h3" className={styles.raceName}>
                      Season Recap
                    </Typography>
                    <SeasonRecap />
                  </>
                ) : (
                  <QueryState query={schedule}>
                    <Typography variant="h6" className={styles.raceLabel}>
                      Weekend Timeline
                    </Typography>
                    <Typography variant="h3" className={styles.raceName}>
                      {nextRace?.raceName}
                    </Typography>
                    <Typography variant="body1" className={styles.raceLocation}>
                      {nextLocation}
                    </Typography>

                    {nextRace && (
                      <Box className={styles.raceTimes}>
                        <Box className={styles.timelineMetaRow}>
                          <Typography className={styles.timelineMetaItem}>
                            Round {nextRace.round}
                          </Typography>
                          {hasSprint(nextRace) && (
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
                              {formatWeekday(session)}
                            </Typography>
                            <Typography
                              variant="body2"
                              className={styles.raceDate}
                            >
                              {formatShortDateTime(session)}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    )}
                  </QueryState>
                )}
              </Box>
            </Grid>
            <Grid
              item
              xs={12}
              md={seasonOver ? 12 : 6}
              className={styles.heroMainContent}
            >
              <Box className={styles.heroTextContent}>
                <QueryState query={latest}>
                  {latestRace ? (
                    <>
                      <Typography variant="h6" className={styles.raceLabel}>
                        {latest.data && latest.data.season < currentYear
                          ? `${latest.data.season} Final Race Results`
                          : 'Latest Race Results'}
                      </Typography>
                      <Typography variant="h3" className={styles.raceName}>
                        {latestRace.raceName}
                      </Typography>
                      <ResultsList results={latestRace.Results.slice(0, 10)} />
                    </>
                  ) : (
                    <Typography variant="h5" sx={{ color: '#fff', mt: 4 }}>
                      No race results available yet
                    </Typography>
                  )}
                </QueryState>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </div>
  );
};

export default HomePage;
