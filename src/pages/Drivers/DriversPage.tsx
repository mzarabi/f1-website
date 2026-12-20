import { Container } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import DriverGrid from '../../components/DriverGrid/DriverGrid';
import QueryState from '../../components/QueryState/QueryState';
import { useDriverStandings } from '../../hooks/queries';
import sharedStyles from '../../styles/shared.module.css';
import { groupByTeam } from '../../utils/drivers';
import styles from './DriversPage.module.css';

const VIEWS = [
  { id: 'standings', label: 'Standings' },
  { id: 'teams', label: 'Teams' },
  { id: 'name', label: 'A–Z' },
];

const DriversPage = () => {
  const query = useDriverStandings();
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
        <header className={styles.header}>
          <h1>Drivers {query.data?.season}</h1>
          <div className={styles.views} role="group" aria-label="Sort drivers">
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

        <QueryState query={query}>
          {view === 'teams' ? (
            <div className={styles.teams}>
              {groupByTeam(standings).map(({ team, drivers }) => (
                <section key={team.constructorId}>
                  <h2>{team.name}</h2>
                  <DriverGrid standings={drivers} positions={positions} />
                </section>
              ))}
            </div>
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
