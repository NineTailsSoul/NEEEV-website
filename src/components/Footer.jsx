import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import { Lock } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { scrollToSection } from '../utils/scroll';

export default function Footer() {
  const { content: siteConfig } = useCms();
  const location = useLocation();
  const navigate = useNavigate();
  const lenis = useLenis();

  const handleLink = (e, href) => {
    e.preventDefault();
    const id = href.replace('#', '');
    if (location.pathname !== '/') {
      navigate(`/#${id}`);
      return;
    }
    scrollToSection(lenis, id);
  };

  const contact = siteConfig.contact || {};
  const hasContactDetails =
    contact.email ||
    contact.phone ||
    (Array.isArray(contact.importantLinks) && contact.importantLinks.length > 0);

  return (
    <footer className="bg-[#09090B] py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 border-b border-white/[0.08]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="font-display text-2xl font-bold tracking-tight text-white">
                {siteConfig.event.name}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#111115] border border-white/[0.1] font-mono text-[11px] text-[#FF5500]">
                {siteConfig.school.shortBadge}
              </span>
            </Link>
            <p className="text-sm text-zinc-400 mt-2 max-w-md">
              {contact.address || `${siteConfig.school.name}, ${siteConfig.school.campus}`}
            </p>
            {hasContactDetails && (
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                {contact.email && (
                  <a href={`mailto:${contact.email}`} className="hover:text-white transition-colors">
                    {contact.email}
                  </a>
                )}
                {contact.phone && <span>{contact.phone}</span>}
                {(contact.importantLinks || []).map((lnk, i) => (
                  <a
                    key={`${lnk.label}-${i}`}
                    href={lnk.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#B8FF29] hover:underline"
                  >
                    {lnk.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <nav className="flex flex-wrap items-center gap-5 text-sm text-zinc-400">
            {(siteConfig.navigation || []).map((item) => (
              <a
                key={item.href}
                href={`/${item.href}`}
                onClick={(e) => handleLink(e, item.href)}
                className="hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <p>{siteConfig.footer.note}</p>
          <div className="flex items-center gap-4 shrink-0">
            <p className="font-mono text-zinc-400">{siteConfig.footer.copyright}</p>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500 hover:text-[#FF5500] transition-colors"
            >
              <Lock className="w-3 h-3" />
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
