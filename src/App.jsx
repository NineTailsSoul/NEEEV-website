import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ReactLenis, useLenis } from 'lenis/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Loader2 } from 'lucide-react';
import { CmsProvider } from './context/CmsContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './admin/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CommandSearch from './components/CommandSearch';
import HomePage from './pages/HomePage';
import ProjectDetailPage from './pages/ProjectDetailPage';

const AdminLoginPage = lazy(() => import('./admin/pages/AdminLoginPage'));
const AdminLayout = lazy(() => import('./admin/components/AdminLayout'));
const AdminOverviewPage = lazy(() => import('./admin/pages/AdminOverviewPage'));
const AdminProjectsPage = lazy(() => import('./admin/pages/AdminProjectsPage'));
const AdminTeamsPage = lazy(() => import('./admin/pages/AdminTeamsPage'));
const AdminContentPage = lazy(() => import('./admin/pages/AdminContentPage'));
const AdminMediaPage = lazy(() => import('./admin/pages/AdminMediaPage'));
const AdminSettingsPage = lazy(() => import('./admin/pages/AdminSettingsPage'));

gsap.registerPlugin(ScrollTrigger);

function RequireAdmin({ children }) {
  const { authenticated, checking } = useAuth();
  if (checking) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-sky-600 animate-spin" />
      </div>
    );
  }
  if (!authenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

function PublicSiteShell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const lenis = useLenis(() => {
    ScrollTrigger.update();
  });

  useEffect(() => {
    if (!lenis) return;
    if (searchOpen) lenis.stop();
    else lenis.start();
  }, [lenis, searchOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#03060C] text-slate-100">
      <Navbar onOpenSearch={() => setSearchOpen(true)} />
      <CommandSearch isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/project/:slug" element={<ProjectDetailPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </div>

      <Footer />
    </div>
  );
}

function AppRoutes() {
  const location = useLocation();
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-sky-600 animate-spin" />
          </div>
        }
      >
        <Routes>
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminLayout />
              </RequireAdmin>
            }
          >
            <Route index element={<AdminOverviewPage />} />
            <Route path="projects" element={<AdminProjectsPage />} />
            <Route path="teams" element={<AdminTeamsPage />} />
            <Route path="content" element={<AdminContentPage />} />
            <Route path="media" element={<AdminMediaPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
          <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Suspense>
    );
  }

  if (reducedMotion) {
    return <PublicSiteShell />;
  }

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.085,
        duration: 1.15,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.5,
      }}
    >
      <PublicSiteShell />
    </ReactLenis>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AuthProvider>
          <CmsProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </CmsProvider>
        </AuthProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
