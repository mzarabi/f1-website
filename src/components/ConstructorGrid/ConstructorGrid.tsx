import React from 'react';
import LazyImage from '../common/LazyImage';
import { Skeleton, Grid } from '@mui/material';
import styles from './ConstructorGrid.module.css';
import teamPhotos from '../../data/teamPhotos';
import teamLogos from '../../data/teamLogos';
import { teamColors } from '../../utils/teamColors';
import { useConstructors } from '../../hooks/useConstructors';

const ConstructorGrid: React.FC = () => {
  const { data: constructors, isLoading, error } = useConstructors();

  const getTeamImage = (constructorId: string) => {
    return teamPhotos[constructorId] || '';
  };

  const getTeamLogo = (constructorId: string) => {
    const logoKey = constructorId.toLowerCase();
    return teamLogos[logoKey] || '';
  };

  const getTeamColor = (constructorName: string) => {
    return teamColors[constructorName] || '#5d5d5d';
  };

  const formatTeamName = (name: string) => {
    return name.replace(' F1 Team', '');
  };

  const getTeamTag = (name: string) => {
    return formatTeamName(name)
      .split(' ')
      .map((word) => word[0])
      .join('')
      .slice(0, 3)
      .toUpperCase();
  };

  const hexToRgb = (hex: string): string => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return '93, 93, 93';
    return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
  };

  if (isLoading) {
    return (
      <div className={styles.gridContainer}>
        <Grid container spacing={3}>
          {[...Array(10)].map((_, index) => (
            <Grid item xs={12} sm={6} key={index}>
              <div className={styles.constructorCard}>
                <Skeleton
                  variant="rectangular"
                  height={250}
                  sx={{ borderRadius: '20px' }}
                />
              </div>
            </Grid>
          ))}
        </Grid>
      </div>
    );
  }

  if (error) {
    return <div>Error loading constructors: {error.message}</div>;
  }

  if (!constructors) {
    return null;
  }

  return (
    <div className={styles.gridContainer}>
      <Grid container spacing={3}>
        {constructors.map((constructor) => {
          const teamColor = getTeamColor(constructor.name);
          const teamRgb = hexToRgb(teamColor);
          const teamImage = getTeamImage(constructor.constructorId);
          const teamLogo = getTeamLogo(constructor.constructorId);

          return (
            <Grid item xs={12} sm={6} key={constructor.constructorId}>
              <div
                className={styles.constructorCard}
                style={{ '--team-rgb': teamRgb } as React.CSSProperties}
              >
                <div className={styles.cardTopRow}>
                  <span className={styles.teamTag}>
                    {getTeamTag(constructor.name)}
                  </span>
                  <span className={styles.teamNation}>
                    {constructor.nationality}
                  </span>
                </div>

                <div className={styles.mediaArea}>
                  {teamImage ? (
                    <LazyImage
                      src={teamImage}
                      alt={constructor.name}
                      className={styles.constructorImage}
                    />
                  ) : (
                    <div className={styles.fallbackMedia}>
                      {formatTeamName(constructor.name)}
                    </div>
                  )}
                </div>

                <div className={styles.constructorInfo}>
                  <div className={styles.constructorNameContainer}>
                    <div className={styles.constructorName}>
                      {formatTeamName(constructor.name)}
                    </div>
                    {teamLogo && (
                      <img
                        src={teamLogo}
                        alt={`${constructor.name} logo`}
                        className={styles.constructorLogo}
                      />
                    )}
                  </div>
                </div>
              </div>
            </Grid>
          );
        })}
      </Grid>
    </div>
  );
};

export default ConstructorGrid;
