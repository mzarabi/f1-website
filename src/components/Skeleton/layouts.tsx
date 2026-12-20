import cards from '../ConstructorGrid/ConstructorGrid.module.css';
import hero from '../DetailHero/DetailHero.module.css';
import driverCards from '../DriverGrid/DriverGrid.module.css';
import features from '../FeatureCard/FeatureCard.module.css';
import layout from '../StatGrid/StatGrid.module.css';
import StatGrid, { Panel } from '../StatGrid/StatGrid';
import standings from '../StandingsTable/StandingsTable.module.css';
import lineups from '../TeamLineups/TeamLineups.module.css';
import tyres from '../TyreStrategy/TyreStrategy.module.css';
import home from '../../pages/Home/HomePage.module.css';
import racePage from '../../pages/RaceDetail/RaceDetailPage.module.css';
import schedule from '../../pages/Schedule/SchedulePage.module.css';
import shared from '../../styles/shared.module.css';
import Skeleton from './Skeleton';

/** Cards tinted by team need a colour, or their background drops out. */
const neutral = { '--team-rgb': '93, 93, 93' } as React.CSSProperties;

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Stands in for a few words within a line of text. */
export const TextSkeleton = ({ width = '4ch' }: { width?: string }) => (
  <Skeleton
    variant="text"
    component="span"
    width={width}
    sx={{ display: 'inline-block', verticalAlign: 'bottom', height: '1lh' }}
  />
);

export const BlockSkeleton = ({ height = 200 }: { height?: number }) => (
  <Skeleton height={height} />
);

const Lines = ({ widths }: { widths: string[] }) => (
  <>
    {widths.map((width, i) => (
      <Skeleton key={i} variant="text" width={width} />
    ))}
  </>
);

export const RowsSkeleton = ({
  rows,
  height = 28,
}: {
  rows: number;
  height?: number;
}) => (
  <div style={{ display: 'grid', gap: '0.75rem' }}>
    {times(rows).map((i) => (
      <Skeleton key={i} height={height} />
    ))}
  </div>
);

export const NextRaceSkeleton = () => (
  <div className={home.next} aria-hidden="true">
    <Skeleton width={320} height={90} />
    <Skeleton width={360} height={40} />
    <Skeleton width={110} height={36} />
  </div>
);

export const FeatureCardSkeleton = ({
  variant,
}: {
  variant: 'portrait' | 'car';
}) => (
  <div className={`${features.card} ${features[variant]}`} style={neutral}>
    <div className={features.text}>
      <Lines widths={['50%', '90%', '65%', '40%']} />
    </div>
    <Skeleton height="75%" sx={{ alignSelf: 'center', mr: 2 }} />
  </div>
);

export const RecapSkeleton = () => (
  <>
    <StatGrid
      stats={['Title margin', 'Different winners', 'Races'].map((label) => ({
        label,
        value: <TextSkeleton />,
      }))}
    />
    <Skeleton height={300} sx={{ mt: '1.25rem' }} />
  </>
);

/** Built like a finished race's card, so nothing grows when the data lands. */
export const ScheduleSkeleton = () => (
  <div className={schedule.grid}>
    {times(12).map((i) => (
      <div key={i} className={schedule.card}>
        <div className={schedule.topRow}>
          <TextSkeleton width="8ch" />
        </div>
        <div className={schedule.track}>
          <Skeleton height="100%" />
        </div>
        <p className={schedule.date}>
          <TextSkeleton width="12ch" />
        </p>
        <h2>
          <TextSkeleton width="10ch" />
        </h2>
        <p className={schedule.location}>
          <TextSkeleton width="18ch" />
        </p>
        <p className={schedule.winner}>
          <span>Winner</span>
          <TextSkeleton width="14ch" />
        </p>
      </div>
    ))}
  </div>
);

export const StandingsSkeleton = ({ rows }: { rows: number }) => (
  <div className={standings.container}>
    <div style={{ padding: '0.75rem 0' }}>
      <RowsSkeleton rows={rows} />
    </div>
  </div>
);

const DriverCardSkeletons = ({ count }: { count: number }) =>
  times(count).map((i) => (
    <div key={i} className={driverCards.driverCard} style={neutral}>
      <div className={driverCards.driverInfo}>
        <Lines widths={['40%', '75%', '55%']} />
      </div>
    </div>
  ));

export const DriverGridSkeleton = () => (
  <div className={driverCards.grid}>
    <DriverCardSkeletons count={12} />
  </div>
);

export const LineupsSkeleton = () => (
  <div className={lineups.grid}>
    {times(6).map((i) => (
      <div key={i} className={lineups.team}>
        <Skeleton width="50%" height={24} sx={{ mb: '0.85rem' }} />
        <div className={driverCards.pair}>
          <DriverCardSkeletons count={2} />
        </div>
      </div>
    ))}
  </div>
);

export const TeamGridSkeleton = () => (
  <div className={cards.grid}>
    {times(9).map((i) => (
      <div key={i} className={cards.card} style={neutral}>
        <div className={cards.topRow}>
          <Skeleton width={40} height={24} />
          <Skeleton width={70} height={24} />
        </div>
        <div className={cards.media}>
          <Skeleton height="100%" />
        </div>
        <div className={cards.info}>
          <div style={{ flex: 1 }}>
            <Lines widths={['50%', '70%']} />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export const RaceSkeleton = () => (
  <>
    <div className={racePage.hero}>
      <div>
        <Lines widths={['30%', '80%', '60%', '40%']} />
      </div>
      <Skeleton height={240} />
    </div>
    <Panel title="Weekend schedule">
      <RowsSkeleton rows={5} />
    </Panel>
  </>
);

export const TyreSkeleton = () => (
  <div className={tyres.rows}>
    <RowsSkeleton rows={20} height={20} />
  </div>
);

export const DetailSkeleton = ({
  variant,
}: {
  variant: 'portrait' | 'car';
}) => (
  <>
    <div
      className={`${hero.hero} ${hero[variant]}`}
      style={{ '--accent': '#5d5d5d' } as React.CSSProperties}
    >
      <div className={hero.content}>
        <Skeleton variant="text" width="30%" />
        <Skeleton width="70%" height={50} sx={{ mt: 1, mb: 3 }} />
        <Skeleton height={160} />
      </div>
      <Skeleton
        height={variant === 'portrait' ? 340 : 200}
        sx={{ alignSelf: 'center', mr: 3 }}
      />
    </div>
    <SeasonDetailSkeleton />
  </>
);

/** The chart, side panel and results of a driver or team. */
export const SeasonDetailSkeleton = () => (
  <div className={layout.split}>
    <section className={shared.panel}>
      <Skeleton height={340} />
    </section>
    <section className={shared.panel}>
      <RowsSkeleton rows={4} height={70} />
    </section>
  </div>
);
