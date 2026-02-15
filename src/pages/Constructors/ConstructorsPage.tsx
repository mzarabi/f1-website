import React from 'react';
import { Container, Typography, Box } from '@mui/material';
import ConstructorGrid from '../../components/ConstructorGrid/ConstructorGrid';
import { useConstructors } from '../../hooks/useConstructors';
import styles from './Constructors.module.css';
import sharedStyles from '../../styles/shared.module.css';

const ConstructorsPage: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const { data: constructors } = useConstructors();

  const uniqueNationalities = new Set(
    constructors?.map((constructor) => constructor.nationality).filter(Boolean)
  ).size;

  const newEntries =
    constructors?.filter(
      (constructor) =>
        constructor.constructorId === 'audi' ||
        constructor.constructorId === 'cadillac'
    ).length || 0;

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box className={styles.heroHeader}>
          <Box>
            <Typography variant="overline" className={styles.kicker}>
              FIA Formula 1 World Championship
            </Typography>
            <Typography variant="h2" className={styles.pageTitle}>
              F1 Teams {currentYear}
            </Typography>
          </Box>

          <Box className={styles.summaryStrip}>
            <Box className={styles.summaryItem}>
              <Typography className={styles.summaryValue}>
                {constructors?.length || 0}
              </Typography>
              <Typography className={styles.summaryLabel}>
                Total Teams
              </Typography>
            </Box>
            <Box className={styles.summaryItem}>
              <Typography className={styles.summaryValue}>
                {uniqueNationalities || 0}
              </Typography>
              <Typography className={styles.summaryLabel}>Countries</Typography>
            </Box>
            <Box className={styles.summaryItem}>
              <Typography className={styles.summaryValue}>
                {newEntries}
              </Typography>
              <Typography className={styles.summaryLabel}>
                New Entries
              </Typography>
            </Box>
          </Box>
        </Box>

        <ConstructorGrid />
      </Container>
    </div>
  );
};

export default ConstructorsPage;
