import { Link } from 'react-router-dom';
import { getTeam } from '../../data/teams';
import type {
  Constructor,
  ConstructorStanding,
  DriverStanding,
} from '../../types/f1';
import styles from './StandingsTable.module.css';

interface Column<T> {
  header: string;
  className?: string;
  cell: (row: T, index: number) => React.ReactNode;
}

interface Standing {
  points: string;
  wins: string;
}

const PODIUM = [styles.topOne, styles.topTwo, styles.topThree];

/** Detail pages cover the latest season only, so older rows stay plain text. */
const maybeLink = (to: string | false, children: React.ReactNode) =>
  to ? (
    <Link to={to} style={{ color: 'inherit' }}>
      {children}
    </Link>
  ) : (
    children
  );

const teamCell = (team: Constructor | undefined, linked: boolean) => (
  <span
    className={styles.teamName}
    style={{
      borderLeftColor: getTeam(team?.constructorId).color ?? '#ffffff',
    }}
  >
    {maybeLink(linked && !!team && `/teams/${team.constructorId}`, team?.name)}
  </span>
);

interface TableProps<T extends Standing> {
  rows: T[];
  rowKey: (row: T) => string;
  columns: Column<T>[];
}

const Table = <T extends Standing>({
  rows,
  rowKey,
  columns,
}: TableProps<T>) => {
  const leaderPoints = Number(rows[0]?.points ?? 0);
  const allColumns: Column<T>[] = [
    {
      header: 'Pos',
      className: `${styles.positionCell} ${styles.center}`,
      cell: (_row, i) => <span className={styles.positionPill}>{i + 1}</span>,
    },
    ...columns,
    {
      header: 'Wins',
      className: styles.center,
      cell: (row) => <span className={styles.winsPill}>{row.wins}</span>,
    },
    {
      header: 'Gap',
      className: styles.center,
      cell: (row, i) => (
        <span
          className={`${styles.gapPill} ${i === 0 ? styles.gapLeader : ''}`}
        >
          {i === 0 ? 'Leader' : `+${leaderPoints - Number(row.points)}`}
        </span>
      ),
    },
    {
      header: 'Points',
      className: styles.right,
      cell: (row) => <span className={styles.pointsPill}>{row.points}</span>,
    },
  ];

  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead>
          <tr>
            {allColumns.map(({ header, className }) => (
              <th key={header} className={className}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={rowKey(row)} className={PODIUM[i]}>
              {allColumns.map(({ header, className, cell }) => (
                <td key={header} className={className}>
                  {cell(row, i)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const DriverStandingsTable = ({
  rows,
  linked,
}: {
  rows: DriverStanding[];
  linked: boolean;
}) => (
  <Table
    rows={rows}
    rowKey={(row) => row.Driver.driverId}
    columns={[
      {
        header: 'Driver',
        cell: ({ Driver }) =>
          maybeLink(
            linked && `/drivers/${Driver.driverId}`,
            `${Driver.givenName} ${Driver.familyName}`
          ),
      },
      {
        header: 'Code',
        className: styles.center,
        cell: ({ Driver }) => (
          <span className={styles.metaPill}>{Driver.code || '--'}</span>
        ),
      },
      {
        header: 'No.',
        className: styles.center,
        cell: ({ Driver }) => (
          <span className={styles.metaPill}>
            {Driver.permanentNumber ? `#${Driver.permanentNumber}` : '--'}
          </span>
        ),
      },
      { header: 'Team', cell: (row) => teamCell(row.Constructors[0], linked) },
      {
        header: 'Nat',
        className: styles.nationalityCell,
        cell: ({ Driver }) => Driver.nationality,
      },
    ]}
  />
);

export const ConstructorStandingsTable = ({
  rows,
  linked,
}: {
  rows: ConstructorStanding[];
  linked: boolean;
}) => (
  <Table
    rows={rows}
    rowKey={(row) => row.Constructor.constructorId}
    columns={[
      { header: 'Team', cell: (row) => teamCell(row.Constructor, linked) },
      {
        header: 'Nat',
        className: styles.nationalityCell,
        cell: (row) => row.Constructor.nationality,
      },
    ]}
  />
);
