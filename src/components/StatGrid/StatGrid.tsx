import styles from './StatGrid.module.css';

export const Panel = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <section className={styles.panel}>
    <h2>{title}</h2>
    {children}
  </section>
);

const StatGrid = ({
  stats,
}: {
  stats: { label: string; value: React.ReactNode }[];
}) => (
  <dl className={styles.grid}>
    {stats.map(({ label, value }) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

export default StatGrid;
