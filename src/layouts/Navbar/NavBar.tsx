import { useState } from 'react';
import { Container, IconButton } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { Link, useLocation } from 'react-router-dom';
import logo from '../../assets/logo.png';

import styles from './NavBar.module.css';
import MobileDrawer from './MobileDrawer';

const NAV_ITEMS = [
  { label: 'Home', path: '/' },
  { label: 'Standings', path: '/standings' },
  { label: 'Schedule', path: '/schedule' },
  { label: 'Drivers', path: '/drivers' },
  { label: 'Teams', path: '/teams' },
];

const NavBar = () => {
  const location = useLocation();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Detail pages highlight their parent section.
  const section = `/${location.pathname.split('/')[1]}`;
  const activePath = section === '/race' ? '/schedule' : section;

  return (
    <header className={styles.header}>
      <Container maxWidth="xl">
        <div className={styles.bar}>
          <Link to="/" className={styles.logo}>
            <img src={logo} alt="F1 home" />
          </Link>

          <nav className={styles.links} aria-label="Main">
            {NAV_ITEMS.map(({ label, path }) => (
              <Link
                key={path}
                to={path}
                aria-current={activePath === path ? 'page' : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>

          <IconButton
            aria-label="Open menu"
            onClick={() => setIsDrawerOpen(true)}
            color="inherit"
            className={styles.menuButton}
          >
            <MenuIcon />
          </IconButton>
          <MobileDrawer
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            items={NAV_ITEMS}
            activeItem={activePath}
          />
        </div>
      </Container>
    </header>
  );
};

export default NavBar;
