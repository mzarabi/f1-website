import { Box, Typography } from '@mui/material';
import styles from './PageHeader.module.css';

interface PageHeaderProps {
  title: string;
  stats: { label: string; value: React.ReactNode }[];
}

const PageHeader = ({ title, stats }: PageHeaderProps) => (
  <Box className={styles.heroHeader}>
    <Box>
      <Typography variant="overline" className={styles.kicker}>
        FIA Formula 1 World Championship
      </Typography>
      <Typography variant="h2" className={styles.pageTitle}>
        {title}
      </Typography>
    </Box>

    <Box className={styles.summaryStrip}>
      {stats.map(({ label, value }) => (
        <Box key={label} className={styles.summaryItem}>
          <Typography className={styles.summaryValue}>{value}</Typography>
          <Typography className={styles.summaryLabel}>{label}</Typography>
        </Box>
      ))}
    </Box>
  </Box>
);

export default PageHeader;
