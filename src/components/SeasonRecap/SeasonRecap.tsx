import { useDriverStandings, useSeasonResults } from '../../hooks/queries';
import { byDriver, cumulativePoints } from '../../utils/season';
import PointsChart from '../PointsChart/PointsChart';
import QueryState from '../QueryState/QueryState';
import { RecapSkeleton } from '../Skeleton/layouts';
import StatGrid from '../StatGrid/StatGrid';

/** How the drivers' title fight has unfolded. */
const SeasonRecap = () => {
  const standings = useDriverStandings();
  const season = standings.data?.season;
  const results = useSeasonResults(season);
  const [leader, second] = standings.data?.items ?? [];
  const rounds = results.data ?? [];

  const winners = rounds.flatMap((round) =>
    round.Results.filter((r) => r.position === '1')
  );
  const series = (standings.data?.items ?? [])
    .slice(0, 5)
    .map(({ Driver }) => ({
      id: Driver.driverId,
      name: `${Driver.givenName} ${Driver.familyName}`,
      values: cumulativePoints(rounds, byDriver(Driver.driverId)),
    }));

  return (
    <QueryState
      query={standings.data ? results : standings}
      skeleton={<RecapSkeleton />}
    >
      <StatGrid
        stats={[
          {
            label: 'Title margin',
            value:
              leader && second
                ? `${Number(leader.points) - Number(second.points)} pts`
                : '-',
          },
          {
            label: 'Different winners',
            value: new Set(winners.map((w) => w.Driver.driverId)).size,
          },
          { label: 'Races', value: rounds.length },
        ]}
      />
      <div style={{ marginTop: '1.25rem' }}>
        <PointsChart rounds={rounds} series={series} />
      </div>
    </QueryState>
  );
};

export default SeasonRecap;
