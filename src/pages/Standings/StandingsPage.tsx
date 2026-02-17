import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Tabs,
  Tab,
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
import DriverStandings from '../../components/DriverStandings/DriverStandings';
import ConstructorStandings from '../../components/ConstructorStandings/ConstructorStandings';
import { useDriverStandings } from '../../hooks/useDriverStandings';
import { useConstructorStandings } from '../../hooks/useConstructorStandings';
import styles from './StandingsPage.module.css';
import sharedStyles from '../../styles/shared.module.css';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`standings-tabpanel-${index}`}
      aria-labelledby={`standings-tab-${index}`}
      {...other}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
};

const StandingsPage: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [tabValue, setTabValue] = useState(0);
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);

  // Check if current year has data, if not default to last year
  const { data: currentYearData } = useDriverStandings(currentYear);
  const { data: selectedDriverData } = useDriverStandings(selectedYear);
  const { data: selectedConstructorData } =
    useConstructorStandings(selectedYear);

  useEffect(() => {
    if (
      currentYearData &&
      (!currentYearData.standings || currentYearData.standings.length === 0)
    ) {
      setSelectedYear(currentYear - 1);
    }
  }, [currentYearData, currentYear]);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleYearChange = (year: number) => {
    setSelectedYear(year);
  };

  // Generate year options (current year down to 10 years ago)
  const yearOptions = Array.from({ length: 11 }, (_, i) => currentYear - i);
  const driverLeader = selectedDriverData?.standings?.[0];
  const constructorLeader = selectedConstructorData?.standings?.[0];

  return (
    <div className={sharedStyles.pageBackground}>
      <Container className={styles.container} maxWidth="xl" sx={{ py: 4 }}>
        <Box className={styles.heroHeader}>
          <Box>
            <Typography variant="overline" className={styles.kicker}>
              FIA Formula 1 World Championship
            </Typography>
            <Typography variant="h2" className={styles.pageTitle}>
              Championship Standings
            </Typography>
          </Box>

          <Box className={styles.summaryStrip}>
            <Box className={styles.summaryItem}>
              <Typography className={styles.summaryValue}>
                {selectedYear}
              </Typography>
              <Typography className={styles.summaryLabel}>Season</Typography>
            </Box>
            <Box className={styles.summaryItem}>
              <Typography className={styles.summaryValue}>
                {driverLeader ? driverLeader.points : '--'}
              </Typography>
              <Typography className={styles.summaryLabel}>
                Driver Leader Pts
              </Typography>
            </Box>
            <Box className={styles.summaryItem}>
              <Typography className={styles.summaryValue}>
                {constructorLeader ? constructorLeader.points : '--'}
              </Typography>
              <Typography className={styles.summaryLabel}>
                Constructor Leader Pts
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box className={styles.controlsBar}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            className={styles.tabs}
            TabIndicatorProps={{
              style: {
                display: 'none',
              },
            }}
          >
            <Tab label="Driver Standings" className={styles.tab} />
            <Tab label="Constructor Standings" className={styles.tab} />
          </Tabs>

          <FormControl size="small" className={styles.yearControl}>
            <Select
              value={selectedYear}
              onChange={(e) => handleYearChange(e.target.value as number)}
              className={styles.yearSelect}
            >
              {yearOptions.map((year) => (
                <MenuItem key={year} value={year}>
                  {year}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <DriverStandings year={selectedYear} />
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <ConstructorStandings year={selectedYear} />
        </TabPanel>
      </Container>
    </div>
  );
};

export default StandingsPage;
