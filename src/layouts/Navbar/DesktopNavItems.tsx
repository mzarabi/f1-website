import React from 'react';
import { Link } from 'react-router-dom';
import { IconButton, Typography } from '@mui/material';
import styles from './NavItems.module.css';

interface NavItem {
  label: string;
  path: string;
}

interface DesktopNavItemsProps {
  items: NavItem[];
  activeItem: string;
}

const DesktopNavItems: React.FC<DesktopNavItemsProps> = ({
  items,
  activeItem,
}) => {
  return (
    <>
      {items.map((item) => (
        <IconButton
          key={item.path}
          component={Link}
          to={item.path}
          disableRipple={true}
          className={styles.navIconButton}
        >
          <Typography
            variant="h6"
            className={`${styles.navButton} ${activeItem === item.path ? styles.activeNavButton : ''}`}
          >
            {item.label}
          </Typography>
        </IconButton>
      ))}
    </>
  );
};

export default DesktopNavItems;
