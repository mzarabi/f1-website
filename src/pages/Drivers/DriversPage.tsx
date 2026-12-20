import { Container } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import DriverGrid from '../../components/DriverGrid/DriverGrid';
import TeamLineups from '../../components/TeamLineups/TeamLineups';
import QueryState from '../../components/QueryState/QueryState';
import {
  useConstructorStandings,
  useDriverStandings,
} from '../../hooks/queries';
import {
  DriverGridSkeleton,
  LineupsSkeleton,
  TextSkeleton,
} from '../../components/Skeleton/layouts';
import sharedStyles from '../../styles/shared.module.css';

const VIEWS = [
  { id: 'standings', label: 'Standings' },
  { id: 'teams', label: 'Teams' },
  { id: 'name', label: 'A–Z' },
];

const DriversPage = () => {
  const query = useDriverStandings();
  const constructors = useConstructorStandings();
  // Kept in the URL so that going back from a driver restores the view.
  const [params, setParams] = useSearchParams();
  const view = params.get('view') ?? 'standings';

  const standings = query.data?.items ?? [];
  const positions = new Map(
    standings.map((s, i) => [s.Driver.driverId, i + 1])
  );

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <header className={sharedStyles.header}>
          <h1>
            Drivers {query.isPending ? <TextSkeleton /> : query.data?.season}
          </h1>
          <div
            className={sharedStyles.views}
            role="group"
            aria-label="Sort drivers"
          >
            {VIEWS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={view === id}
                onClick={() =>
                  setParams(id === 'standings' ? {} : { view: id }, {
                    replace: true,
                  })
                }
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        <QueryState
          query={view === 'teams' ? [query, constructors] : query}
          skeleton={
            view === 'teams' ? <LineupsSkeleton /> : <DriverGridSkeleton />
          }
        >
          {view === 'teams' ? (
            <TeamLineups
              teams={constructors.data?.items ?? []}
              drivers={standings}
              positions={positions}
            />
          ) : (
            <DriverGrid
              standings={
                view === 'name'
                  ? [...standings].sort((a, b) =>
                      a.Driver.familyName.localeCompare(b.Driver.familyName)
                    )
                  : standings
              }
              positions={positions}
            />
          )}
        </QueryState>
      </Container>
    </div>
  );
};

export default DriversPage;
