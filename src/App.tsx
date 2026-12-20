import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Container } from '@mui/material';
import Skeleton from './components/Skeleton/Skeleton';
import NavBar from './layouts/Navbar/NavBar';
import ScrollToTop from './components/ScrollToTop/ScrollToTop';

const StandingsPage = React.lazy(
  () => import('./pages/Standings/StandingsPage')
);
const DriverDetailPage = React.lazy(
  () => import('./pages/DriverDetail/DriverDetailPage')
);
const TeamDetailPage = React.lazy(
  () => import('./pages/TeamDetail/TeamDetailPage')
);
const HomePage = React.lazy(() => import('./pages/Home/HomePage'));
const DriversPage = React.lazy(() => import('./pages/Drivers/DriversPage'));
const SchedulePage = React.lazy(() => import('./pages/Schedule/SchedulePage'));
const RaceDetailPage = React.lazy(
  () => import('./pages/RaceDetail/RaceDetailPage')
);
const ConstructorsPage = React.lazy(
  () => import('./pages/Constructors/ConstructorsPage')
);

// Shown while a page's code loads, ahead of the page's own data skeletons.
const LoadingFallback = () => (
  <Container maxWidth="xl" sx={{ py: 4 }} role="status" aria-label="Loading">
    <Skeleton height={400} />
  </Container>
);

const App = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <NavBar />
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/race/:round" element={<RaceDetailPage />} />
          <Route path="/drivers" element={<DriversPage />} />
          <Route path="/teams" element={<ConstructorsPage />} />
          <Route path="/drivers/:driverId" element={<DriverDetailPage />} />
          <Route path="/teams/:constructorId" element={<TeamDetailPage />} />
          <Route path="/standings" element={<StandingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
