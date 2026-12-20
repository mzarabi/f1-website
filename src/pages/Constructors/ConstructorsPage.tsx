import { Container } from '@mui/material';
import ConstructorGrid from '../../components/ConstructorGrid/ConstructorGrid';
import PageHeader from '../../components/PageHeader/PageHeader';
import { useConstructors } from '../../hooks/queries';
import sharedStyles from '../../styles/shared.module.css';

const ConstructorsPage = () => {
  const { data } = useConstructors();
  const constructors = data?.items ?? [];
  const previous = useConstructors(
    data && data.season - 1,
    data !== undefined
  ).data;

  const nationalities = new Set(
    constructors.map((c) => c.nationality).filter(Boolean)
  ).size;

  const previousIds = new Set(previous?.items.map((c) => c.constructorId));
  const newEntries = previous
    ? constructors.filter((c) => !previousIds.has(c.constructorId)).length
    : '-';

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <PageHeader
          title={`F1 Teams ${data?.season ?? ''}`}
          stats={[
            { label: 'Total Teams', value: constructors.length },
            { label: 'Countries', value: nationalities },
            { label: 'New Entries', value: newEntries },
          ]}
        />
        <ConstructorGrid />
      </Container>
    </div>
  );
};

export default ConstructorsPage;
