import { Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { getTeam } from '../../data/teams';
import type { Result } from '../../types/f1';
import { formatResultTime } from '../../utils/race';
import styles from './ResultsList.module.css';

const ResultsList = ({ results }: { results: Result[] }) => (
  <div className={styles.resultsList}>
    {results.map((result) => (
      <div
        key={result.position}
        className={styles.resultItem}
        style={{
          borderLeft: `4px solid ${getTeam(result.Constructor.constructorId).color ?? '#ff1801'}`,
        }}
      >
        <Typography variant="h6" className={styles.position}>
          {result.position}
        </Typography>
        <Typography variant="body1" className={styles.name}>
          <Link
            to={`/drivers/${result.Driver.driverId}`}
            style={{ color: 'inherit', textDecoration: 'none' }}
          >
            {result.Driver.givenName} {result.Driver.familyName}
          </Link>
        </Typography>
        <Typography variant="body1" className={styles.time}>
          {formatResultTime(result)}
        </Typography>
      </div>
    ))}
  </div>
);

export default ResultsList;
