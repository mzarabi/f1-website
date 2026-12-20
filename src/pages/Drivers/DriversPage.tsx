import { Container } from '@mui/material';
import DriverGrid from '../../components/DriverGrid/DriverGrid';
import PageHeader from '../../components/PageHeader/PageHeader';
import { useDrivers } from '../../hooks/queries';
import { getAge } from '../../utils/date';
import sharedStyles from '../../styles/shared.module.css';

const DriversPage = () => {
  const { data } = useDrivers();
  const drivers = data?.items ?? [];

  const nationalities = new Set(
    drivers.map((driver) => driver.nationality).filter(Boolean)
  ).size;

  const averageAge = drivers.length
    ? Math.round(
        drivers.reduce((sum, driver) => sum + getAge(driver.dateOfBirth), 0) /
          drivers.length
      )
    : '-';

  return (
    <div className={sharedStyles.pageBackground}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <PageHeader
          title={`F1 Drivers ${data?.season ?? ''}`}
          stats={[
            { label: 'Drivers', value: drivers.length },
            { label: 'Nationalities', value: nationalities },
            { label: 'Avg Age', value: averageAge },
          ]}
        />
        <DriverGrid />
      </Container>
    </div>
  );
};

export default DriversPage;
