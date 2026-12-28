import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router';
import { MotionConfig } from 'motion/react';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import DemoPanel from './components/DemoPanel.jsx';

const Landing = lazy(() => import('./pages/Landing.jsx'));
const Welcome = lazy(() => import('./pages/Welcome.jsx'));
const Workspace = lazy(() => import('./pages/Workspace.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const ComponentGallery = import.meta.env.DEV
  ? lazy(() => import('./pages/ComponentGallery.jsx'))
  : null;

const basename = import.meta.env.BASE_URL.replace(/\/$/, '');

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter basename={basename}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <ErrorBoundary>
          <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
            <Routes>
              <Route path="/" element={<Workspace />} />
              <Route path="/landing-page" element={<Landing />} />
              <Route path="/workspaces" element={<Welcome />} />
              <Route path="/write" element={<Navigate to="/" replace />} />
              {ComponentGallery && <Route path="/components" element={<ComponentGallery />} />}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
        <DemoControls />
      </BrowserRouter>
    </MotionConfig>
  );
}

// The Demo button belongs to the prototype, not the marketing page.
function DemoControls() {
  return /^\/landing-page\/?$/.test(useLocation().pathname) ? null : <DemoPanel />;
}
