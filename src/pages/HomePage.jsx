import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PageLoader from '../components/PageLoader';
import HeroSection from '../components/HeroSection';
import ScrollTicker from '../components/ScrollTicker';
import AboutSection from '../components/AboutSection';
import FeaturedProjects from '../components/FeaturedProjects';
import ExploreProjects from '../components/ExploreProjects';
import TeamsSection from '../components/TeamsSection';
import GallerySection from '../components/GallerySection';
import FaqSection from '../components/FaqSection';
import { scrollToSection, scrollToTop } from '../utils/scroll';

const FloatingCubeStage = lazy(() => import('../components/FloatingCubeStage'));

// Track whether the 3D asset has already finished loading in this browser tab session
let cubeReadyInSession = false;

export default function HomePage() {
  const location = useLocation();
  const lenis = useLenis();

  const shouldShowPreloader = !cubeReadyInSession && !location.hash;
  const [loading, setLoading] = useState(shouldShowPreloader);
  const [loadProgress, setLoadProgress] = useState(shouldShowPreloader ? 12 : 100);

  // Smooth incremental progress while Three.js chunk + GLB stream initiate
  useEffect(() => {
    if (!loading) return undefined;
    const interval = window.setInterval(() => {
      setLoadProgress((prev) => (prev < 68 ? prev + 4 : prev));
    }, 120);
    // Safety fallback so slow/offline networks never trap visitors
    const fallbackTimer = window.setTimeout(() => {
      cubeReadyInSession = true;
      setLoadProgress(100);
      setLoading(false);
    }, 9000);
    return () => {
      clearInterval(interval);
      clearTimeout(fallbackTimer);
    };
  }, [loading]);

  // Pause scroll while preloader is visible, then refresh ScrollTrigger once revealed
  useEffect(() => {
    if (!lenis) return;
    if (loading) {
      lenis.stop();
      scrollToTop(lenis, true);
    } else {
      lenis.start();
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  }, [lenis, loading]);

  const handleCubeProgress = useCallback((pct) => {
    setLoadProgress((prev) => Math.max(prev, pct));
  }, []);

  const handleCubeReady = useCallback(() => {
    cubeReadyInSession = true;
    setLoadProgress(100);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const timer = setTimeout(() => scrollToSection(lenis, id), 80);
      return () => clearTimeout(timer);
    } else {
      scrollToTop(lenis, true);
    }
  }, [location.hash, lenis]);

  return (
    <main className="relative">
      <PageLoader visible={loading} progress={loadProgress} />
      <Suspense fallback={null}>
        <FloatingCubeStage onProgress={handleCubeProgress} onReady={handleCubeReady} />
      </Suspense>
      <HeroSection />
      <ScrollTicker />
      <AboutSection />
      <FeaturedProjects />
      <ExploreProjects />
      <TeamsSection />
      <GallerySection />
      <FaqSection />
    </main>
  );
}
