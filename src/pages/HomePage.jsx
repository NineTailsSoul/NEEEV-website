import { lazy, Suspense, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLenis } from 'lenis/react';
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

export default function HomePage() {
  const location = useLocation();
  const lenis = useLenis();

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
      <Suspense fallback={null}>
        <FloatingCubeStage />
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
