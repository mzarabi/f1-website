import { useState } from 'react';
import {
  Container,
  Box,
  Tabs,
  Tab,
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
import PageHeader from '../../components/PageHeader/PageHeader';
import QueryState from '../../components/QueryState/QueryState';
import {
  ConstructorStandingsTable,
  DriverStandingsTable,
} from '../../components/StandingsTable/StandingsTable';
import {
  useConstructorStandings,
  useDriverStandings,
} from '../../hooks/queries';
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

const StandingsPage = () => {
  const currentYear = new Date().getFullYear();
  const [tabValue, setTabValue] = useState(0);
  const [pickedYear, setPickedYear] = useState<number>();

  // Until a year is picked, show the latest season that has standings.
  const drivers = useDriverStandings(pickedYear);
  const selectedYear = pickedYear ?? drivers.data?.season;
  const constructors = useConstructorStandings(
    selectedYear,
    selectedYear !== undefined
  );

  const latestSeason = useDriverStandings().data?.season;
  const isLatest = selectedYear === latestSeason;

  // Current year down to 10 years ago
  const yearOptions = Array.from({ length: 11 }, (_, i) => currentYear - i);

  return (
    <div className={sharedStyles.pageBackground}>
      <Container className={styles.container} maxWidth="xl" sx={{ py: 4 }}>
        <PageHeader
          title="Championship Standings"
          stats={[
            { label: 'Season', value: selectedYear ?? '--' },
            {
              label: 'Driver Leader Pts',
              value: drivers.data?.items[0]?.points ?? '--',
            },
            {
              label: 'Constructor Leader Pts',
              value: constructors.data?.items[0]?.points ?? '--',
            },
          ]}
        />

        <Box className={styles.controlsBar}>
          <Tabs
            value={tabValue}
            onChange={(_event, value: number) => setTabValue(value)}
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
              value={selectedYear ?? ''}
              onChange={(e) => setPickedYear(Number(e.target.value))}
              inputProps={{ 'aria-label': 'Season' }}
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
          <QueryState query={drivers}>
            <DriverStandingsTable
              linked={isLatest}
              rows={drivers.data?.items ?? []}
            />
          </QueryState>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <QueryState query={constructors}>
            <ConstructorStandingsTable
              linked={isLatest}
              rows={constructors.data?.items ?? []}
            />
          </QueryState>
        </TabPanel>
      </Container>
    </div>
  );
};

export default StandingsPage;
