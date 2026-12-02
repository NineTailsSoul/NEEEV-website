/**
 * Smoothly scrolls to a DOM element ID or numeric Y offset using Lenis when available,
 * falling back cleanly to native window scrolling (e.g., when reduced motion is enabled).
 */
export function scrollToSection(lenis, id, offset = -64) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { offset, duration: 1.05 });
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export function scrollToTop(lenis, immediate = true) {
  if (lenis) {
    lenis.scrollTo(0, { immediate });
  } else {
    window.scrollTo({ top: 0, behavior: immediate ? 'instant' : 'smooth' });
  }
}
