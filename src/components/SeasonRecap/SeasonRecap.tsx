import { useDriverStandings, useSeasonResults } from '../../hooks/queries';
import { byDriver, cumulativePoints } from '../../utils/season';
import PointsChart from '../PointsChart/PointsChart';
import QueryState from '../QueryState/QueryState';
import StatGrid from '../StatGrid/StatGrid';

/** Off-season summary of the title fight. */
const SeasonRecap = () => {
  const standings = useDriverStandings();
  const season = standings.data?.season;
  const results = useSeasonResults(season);
  const [champion, runnerUp] = standings.data?.items ?? [];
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
    <QueryState query={results}>
      <StatGrid
        stats={[
          {
            label: 'Title margin',
            value:
              champion && runnerUp
                ? `${Number(champion.points) - Number(runnerUp.points)} pts`
                : '-',
          },
          { label: 'Champion wins', value: champion?.wins ?? '-' },
          {
            label: 'Different winners',
            value: new Set(winners.map((w) => w.Driver.driverId)).size,
          },
          { label: 'Races', value: rounds.length },
        ]}
      />
      <h3>Title fight: top five</h3>
      <PointsChart rounds={rounds} series={series} />
    </QueryState>
  );
};

export default SeasonRecap;
