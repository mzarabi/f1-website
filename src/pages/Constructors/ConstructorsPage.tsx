import { Container } from '@mui/material';
import ConstructorGrid from '../../components/ConstructorGrid/ConstructorGrid';
import QueryState from '../../components/QueryState/QueryState';
import {
  useConstructorStandings,
  useDriverStandings,
} from '../../hooks/queries';
import {
  TeamGridSkeleton,
  TextSkeleton,
} from '../../components/Skeleton/layouts';
import sharedStyles from '../../styles/shared.module.css';

const ConstructorsPage = () => {
  const query = useConstructorStandings();
  const drivers = useDriverStandings();

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <header className={sharedStyles.header}>
          <h1>
            Teams {query.isPending ? <TextSkeleton /> : query.data?.season}
          </h1>
        </header>

        <QueryState query={[query, drivers]} skeleton={<TeamGridSkeleton />}>
          <ConstructorGrid
            standings={query.data?.items ?? []}
            drivers={drivers.data?.items ?? []}
          />
        </QueryState>
      </Container>
    </div>
  );
};

export default ConstructorsPage;
