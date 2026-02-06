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

  useEffect(() => {
    if (
      currentYearData &&
      (!currentYearData.standings || currentYearData.standings.length === 0)
    ) {
      setSelectedYear(currentYear - 1);
    }
  }, [currentYearData, currentYear]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleYearChange = (year: number) => {
    setSelectedYear(year);
  };

  // Generate year options (current year down to 10 years ago)
  const yearOptions = Array.from({ length: 11 }, (_, i) => currentYear - i);

  return (
    <div className={sharedStyles.pageBackground}>
      <Container className={styles.container} maxWidth="xl" sx={{ py: 4 }}>
        <Typography variant="h2" className={styles.pageTitle}>
          Championship Standings
        </Typography>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            mb: 4,
            maxWidth: '800px',
            margin: '0 auto',
            marginBottom: 4,
          }}
        >
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            className={styles.tabs}
            textColor="inherit"
            TabIndicatorProps={{
              style: {
                backgroundColor: '#ff1801',
              },
            }}
          >
            <Tab label="Driver Standings" className={styles.tab} />
            <Tab label="Constructor Standings" className={styles.tab} />
          </Tabs>

          <FormControl size="small" sx={{ minWidth: 90 }}>
            <Select
              value={selectedYear}
              onChange={(e) => handleYearChange(e.target.value as number)}
              sx={{
                color: '#fff',
                fontSize: '1rem',
                '.MuiOutlinedInput-notchedOutline': {
                  borderColor: 'rgba(255, 24, 1, 0.5)',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#ff1801',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#ff1801',
                },
                '.MuiSvgIcon-root': {
                  color: '#ff1801',
                },
              }}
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
