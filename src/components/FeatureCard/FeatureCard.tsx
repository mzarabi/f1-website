import { Link } from 'react-router-dom';
import { hexToRgb } from '../../utils/color';
import Skeleton from '../Skeleton/Skeleton';
import styles from './FeatureCard.module.css';

interface FeatureCardProps {
  to: string;
  label: string;
  title: string;
  meta?: string;
  points: string;
  color?: string;
  image?: string;
  imageLoading?: boolean;
  /** Portraits are cropped to the upper body; cars are shown whole. */
  variant: 'portrait' | 'car';
}

const FeatureCard = ({
  to,
  label,
  title,
  meta,
  points,
  color = '#ff1801',
  image,
  imageLoading,
  variant,
}: FeatureCardProps) => (
  <Link
    to={to}
    className={`${styles.card} ${styles[variant]}`}
    style={{ '--team-rgb': hexToRgb(color) } as React.CSSProperties}
  >
    <div className={styles.text}>
      <p className={styles.label}>{label}</p>
      <h2>{title}</h2>
      <p>{meta}</p>
      <p className={styles.points}>{points} PTS</p>
    </div>
    {image && <img src={image} alt="" />}
    {imageLoading && <Skeleton height="75%" sx={{ alignSelf: 'center' }} />}
  </Link>
);

export default FeatureCard;
