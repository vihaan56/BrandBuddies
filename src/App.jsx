import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PublicContentProvider } from './PublicContent';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';

const PolicyPage = lazy(() => import('./pages/PolicyPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const WorkPage = lazy(() => import('./pages/WorkPage'));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));
const InsightsPage = lazy(() => import('./pages/InsightsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const AdminRoutes = import.meta.env.SSR ? null : lazy(() => import('./admin/AdminRoutes'));

import Preloader from './components/Preloader';

function PageFallback() {
  return <Preloader pending />;
}

function PublicLayoutRoutes() {
  return (
    <Layout>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/privacy" element={<PolicyPage />} />
          <Route path="/terms" element={<PolicyPage terms />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:slug" element={<ServicesPage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/work/:slug" element={<ProjectDetailPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/insights/:slug" element={<InsightsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}

export default function App({ Router = BrowserRouter, location, initial, metadata }) {
  return (
    <Router location={location}>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          {AdminRoutes && <Route path="/admin/*" element={<AdminRoutes />} />}
          <Route path="*" element={<PublicContentProvider initial={initial} metadata={metadata} loading={<PageFallback />}><PublicLayoutRoutes /></PublicContentProvider>} />
        </Routes>
      </Suspense>
    </Router>
  );
}
