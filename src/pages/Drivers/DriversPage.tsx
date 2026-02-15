import React from 'react';
import { Container, Typography, Box } from '@mui/material';
import DriverGrid from '../../components/DriverGrid/DriverGrid';
import { useDrivers } from '../../hooks/useDrivers';
import styles from './Drivers.module.css';
import sharedStyles from '../../styles/shared.module.css';

const DriversPage: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const { data: drivers } = useDrivers();

  const uniqueNationalities = new Set(
    drivers?.map((driver) => driver.nationality).filter(Boolean)
  ).size;

  const averageAge = drivers?.length
    ? Math.round(
        drivers.reduce((total, driver) => {
          const age =
            new Date().getFullYear() -
            new Date(driver.dateOfBirth).getFullYear();
          return total + age;
        }, 0) / drivers.length
      )
    : 0;

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box className={styles.heroHeader}>
          <Box>
            <Typography variant="overline" className={styles.kicker}>
              FIA Formula 1 World Championship
            </Typography>
            <Typography variant="h2" className={styles.pageTitle}>
              F1 Drivers {currentYear}
            </Typography>
          </Box>

          <Box className={styles.summaryStrip}>
            <Box className={styles.summaryItem}>
              <Typography className={styles.summaryValue}>
                {drivers?.length || 0}
              </Typography>
              <Typography className={styles.summaryLabel}>Grid Size</Typography>
            </Box>
            <Box className={styles.summaryItem}>
              <Typography className={styles.summaryValue}>
                {uniqueNationalities || 0}
              </Typography>
              <Typography className={styles.summaryLabel}>
                Nationalities
              </Typography>
            </Box>
            <Box className={styles.summaryItem}>
              <Typography className={styles.summaryValue}>
                {averageAge || '-'}
              </Typography>
              <Typography className={styles.summaryLabel}>Avg Age</Typography>
            </Box>
          </Box>
        </Box>

        <DriverGrid />
      </Container>
    </div>
  );
};

export default DriversPage;
