import { Link } from 'react-router-dom';
import { getTeam } from '../../data/teams';
import type {
  Constructor,
  ConstructorStanding,
  DriverStanding,
} from '../../types/f1';
import { hexToRgb } from '../../utils/color';
import styles from './StandingsTable.module.css';

/** Detail pages cover the latest season only, so older rows stay plain text. */
const maybeLink = (to: string | false, children: React.ReactNode) =>
  to ? <Link to={to}>{children}</Link> : children;

interface Row {
  id: string;
  name: React.ReactNode;
  team?: Constructor;
  wins: string;
  points: string;
}

interface TableProps {
  rows: Row[];
  nameHeader: string;
  /** Adds a team column, for tables whose rows aren't teams themselves. */
  linked?: boolean;
  showTeam?: boolean;
}

const Table = ({ rows, nameHeader, showTeam, linked = false }: TableProps) => {
  const leader = Number(rows[0]?.points ?? 0);

  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Pos</th>
            <th>{nameHeader}</th>
            {showTeam && <th className={styles.wide}>Team</th>}
            <th className={styles.wide}>Wins</th>
            <th className={styles.barCell} aria-hidden="true" />
            <th className={styles.number}>Gap</th>
            <th className={styles.number}>Points</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const color = getTeam(row.team?.constructorId).color ?? '#5d5d5d';
            return (
              <tr
                key={row.id}
                style={{ '--team-rgb': hexToRgb(color) } as React.CSSProperties}
              >
                <td className={styles.position}>{i + 1}</td>
                <td className={styles.name}>
                  <span>{row.name}</span>
                </td>
                {showTeam && (
                  <td className={styles.wide}>
                    {maybeLink(
                      linked &&
                        !!row.team &&
                        `/teams/${row.team.constructorId}`,
                      row.team?.name
                    )}
                  </td>
                )}
                <td className={styles.wide}>{row.wins}</td>
                <td className={styles.barCell} aria-hidden="true">
                  <div
                    className={styles.bar}
                    style={{
                      width: `${leader ? (Number(row.points) / leader) * 100 : 0}%`,
                    }}
                  />
                </td>
                <td className={`${styles.number} ${styles.gap}`}>
                  {i === 0 ? '–' : `−${leader - Number(row.points)}`}
                </td>
                <td className={`${styles.number} ${styles.points}`}>
                  {row.points}
                </td>
              </tr>
            );
          })}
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
    nameHeader="Driver"
    showTeam
    linked={linked}
    rows={rows.map(({ Driver, Constructors, wins, points }) => ({
      id: Driver.driverId,
      name: maybeLink(
        linked && `/drivers/${Driver.driverId}`,
        `${Driver.givenName} ${Driver.familyName}`
      ),
      team: Constructors[0],
      wins,
      points,
    }))}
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
    nameHeader="Team"
    rows={rows.map(({ Constructor, wins, points }) => ({
      id: Constructor.constructorId,
      name: maybeLink(
        linked && `/teams/${Constructor.constructorId}`,
        Constructor.name
      ),
      team: Constructor,
      wins,
      points,
    }))}
  />
);
