import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Container } from '@mui/material';
import QueryState from '../../components/QueryState/QueryState';
import {
  ConstructorStandingsTable,
  DriverStandingsTable,
} from '../../components/StandingsTable/StandingsTable';
import {
  useConstructorStandings,
  useDriverStandings,
} from '../../hooks/queries';
import {
  StandingsSkeleton,
  TextSkeleton,
} from '../../components/Skeleton/layouts';
import sharedStyles from '../../styles/shared.module.css';

const VIEWS = [
  { id: 'drivers', label: 'Drivers' },
  { id: 'constructors', label: 'Constructors' },
] as const;

const StandingsPage = () => {
  const currentYear = new Date().getFullYear();
  const [params, setParams] = useSearchParams();
  const view =
    params.get('view') === 'constructors' ? 'constructors' : 'drivers';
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
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <header className={sharedStyles.header}>
          <h1>
            Standings{' '}
            {selectedYear === undefined && drivers.isPending ? (
              <TextSkeleton />
            ) : (
              selectedYear
            )}
          </h1>
          <div className={sharedStyles.controls}>
            <div
              className={sharedStyles.views}
              role="group"
              aria-label="Championship"
            >
              {VIEWS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={view === id}
                  onClick={() =>
                    setParams(id === 'drivers' ? {} : { view: id }, {
                      replace: true,
                    })
                  }
                >
                  {label}
                </button>
              ))}
            </div>
            <select
              className={sharedStyles.select}
              aria-label="Season"
              value={selectedYear ?? ''}
              onChange={(e) => setPickedYear(Number(e.target.value))}
            >
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </header>

        {view === 'drivers' ? (
          <QueryState
            query={drivers}
            skeleton={<StandingsSkeleton rows={20} />}
          >
            <DriverStandingsTable
              linked={isLatest}
              rows={drivers.data?.items ?? []}
            />
          </QueryState>
        ) : (
          <QueryState
            // Constructors wait for the drivers to say which year to load.
            query={selectedYear === undefined ? drivers : constructors}
            skeleton={<StandingsSkeleton rows={10} />}
          >
            <ConstructorStandingsTable
              linked={isLatest}
              rows={constructors.data?.items ?? []}
            />
          </QueryState>
        )}
      </Container>
    </div>
  );
};

export default StandingsPage;
