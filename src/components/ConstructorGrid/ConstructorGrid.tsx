import React from 'react';
import LazyImage from '../common/LazyImage';
import { Skeleton, Grid } from '@mui/material';
import styles from './ConstructorGrid.module.css';
import { Link } from 'react-router-dom';
import { getTeam } from '../../data/teams';
import { useConstructors } from '../../hooks/queries';
import { hexToRgb } from '../../utils/color';

const ConstructorGrid: React.FC = () => {
  const { data, isLoading, error } = useConstructors();
  const constructors = data?.items;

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
          const team = getTeam(constructor.constructorId);
          const teamRgb = hexToRgb(team.color ?? '#5d5d5d');
          const teamImage = team.photo;
          const teamLogo = team.logo;

          return (
            <Grid item xs={12} sm={6} key={constructor.constructorId}>
              <Link
                to={`/teams/${constructor.constructorId}`}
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
              </Link>
            </Grid>
          );
        })}
      </Grid>
    </div>
  );
};

export default ConstructorGrid;
