import StatGrid from '../StatGrid/StatGrid';
import styles from './DetailHero.module.css';

interface DetailHeroProps {
  kicker: React.ReactNode;
  title: string;
  stats: { label: string; value: React.ReactNode }[];
  image?: { src: string; alt: string };
  /** Portraits are cropped to the upper body; cars are shown whole. */
  variant: 'portrait' | 'car';
  color?: string;
}

const DetailHero = ({
  kicker,
  title,
  stats,
  image,
  variant,
  color = '#ff1801',
}: DetailHeroProps) => (
  <header
    className={`${styles.hero} ${styles[variant]}`}
    style={{ '--accent': color } as React.CSSProperties}
  >
    <div className={styles.content}>
      <p className={styles.kicker}>{kicker}</p>
      <h1 className={styles.title}>{title}</h1>
      <StatGrid stats={stats} />
    </div>
    {image && <img className={styles.image} src={image.src} alt={image.alt} />}
  </header>
);

export default DetailHero;
