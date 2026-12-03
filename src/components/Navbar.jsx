import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { Menu, Search, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { scrollToSection } from '../utils/scroll';

export default function Navbar({ onOpenSearch }) {
  const { content: siteConfig } = useCms();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const lenis = useLenis();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection('');
      return;
    }

    const sectionIds = (siteConfig.navigation || []).map((n) => n.href.replace('#', ''));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname, siteConfig.navigation]);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    const id = href.replace('#', '');
    if (location.pathname !== '/') {
      navigate(`/#${id}`);
      return;
    }
    scrollToSection(lenis, id);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#060B14]/88 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
          : 'bg-[#03060C]/55 backdrop-blur-md border-b border-white/[0.06]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Monogram + School Identity */}
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          {siteConfig.school.logoPath ? (
            <img
              src={siteConfig.school.logoPath}
              alt={siteConfig.school.name}
              className="h-8 w-8 rounded-md object-contain bg-[#0B1220] p-1 border border-white/15"
            />
          ) : (
            <div className="h-9 w-9 rounded-lg bg-[#0B1220] border border-white/15 shadow-sm flex items-center justify-center group-hover:border-[#0D84FF] transition-colors">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
                <path
                  d="M5 19V5L13 15V5"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="square"
                />
                <path
                  d="M19 5V19"
                  stroke="#0D84FF"
                  strokeWidth="2.2"
                  strokeLinecap="square"
                />
                <circle cx="19" cy="5" r="1.6" fill="#38BDF8" />
              </svg>
            </div>
          )}
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold tracking-tight text-white text-base leading-none">
                {siteConfig.event.name}
              </span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-wider rounded bg-sky-500/10 text-sky-300 border border-sky-400/25">
                {siteConfig.school.shortBadge}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 leading-tight mt-0.5 hidden md:block">
              {siteConfig.school.name}, {siteConfig.school.campus}
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
          {(siteConfig.navigation || []).map((item) => {
            const isActive = activeSection === item.href;
            return (
              <a
                key={item.href}
                href={`/${item.href}`}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`relative px-3.5 py-2 text-sm rounded-lg transition-colors ${
                  isActive
                    ? 'text-white font-medium bg-white/[0.06]'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-[#0D84FF]" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm text-slate-200 bg-[#0B1220]/90 hover:bg-white/[0.08] border border-white/15 hover:border-sky-400/50 rounded-lg shadow-sm transition-colors"
            aria-label="Search projects and teams"
          >
            <Search className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden md:inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.07] text-slate-300 border border-white/10">
              ⌘K
            </kbd>
          </button>

          <a
            href="/#projects"
            onClick={(e) => handleNavClick(e, '#projects')}
            className="hidden sm:inline-flex items-center px-4 py-1.5 text-sm font-semibold rounded-full bg-[#0D84FF] hover:bg-[#1E90FF] text-white shadow-[0_0_22px_rgba(13,132,255,0.35)] transition-colors"
          >
            {siteConfig.event.ctaPrimary}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 border border-white/15"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Scroll Progress Rail */}
      <motion.div
        style={{ scaleX }}
        className="h-[2px] w-full origin-left bg-gradient-to-r from-[#0D84FF] via-[#38BDF8] to-cyan-400"
      />

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#060B14]/95 backdrop-blur-xl border-b border-white/10 px-4 py-4 space-y-1 shadow-2xl">
          <p className="px-3 pb-2 text-[11px] font-mono uppercase tracking-wider text-slate-400">
            {siteConfig.school.name} · {siteConfig.school.campus}
          </p>
          {(siteConfig.navigation || []).map((item) => (
            <a
              key={item.href}
              href={`/${item.href}`}
              onClick={(e) => handleNavClick(e, item.href)}
              className="block px-3 py-2.5 text-sm font-medium text-slate-200 hover:text-[#38BDF8] hover:bg-white/[0.06] rounded-lg"
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
