import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCms } from '../../context/CmsContext';
import { useToast } from '../ToastContext';

const navItems = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/teams', label: 'Teams & Members', icon: Users },
  { to: '/admin/content', label: 'Website Content', icon: LayoutTemplate },
  { to: '/admin/media', label: 'Presentations & Media', icon: FileText },
  { to: '/admin/settings', label: 'Security & Settings', icon: ShieldCheck },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const { content } = useCms();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(() => {
    return localStorage.getItem('neev_admin_theme') !== 'light';
  });

  useEffect(() => {
    localStorage.setItem('neev_admin_theme', dark ? 'dark' : 'light');
  }, [dark]);

  const handleLogout = async () => {
    await logout();
    addToast('Signed out from Admin Panel', 'info');
    navigate('/admin/login');
  };

  return (
    <div className={dark ? 'dark' : ''}>
      <div className="min-h-screen flex bg-zinc-50 dark:bg-[#09090B] text-zinc-900 dark:text-[#F5F5F7]">
        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 flex flex-col bg-white dark:bg-[#111115] border-r border-zinc-200 dark:border-white/[0.08] transition-transform duration-200 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="h-16 px-5 flex items-center justify-between border-b border-zinc-200 dark:border-white/[0.08]">
            <Link to="/admin" className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-[#09090B] border border-white/15 flex items-center justify-center text-[#FF5500] font-display font-bold">
                N
              </div>
              <div>
                <p className="font-display text-sm font-bold leading-none">
                  {content.event?.name || 'NEEV'} CMS
                </p>
                <p className="font-mono text-[10px] text-zinc-500 mt-0.5">ADMIN STUDIO</p>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#FF5500] text-black font-semibold'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.05]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="p-3 border-t border-zinc-200 dark:border-white/[0.08] space-y-2">
            <Link
              to="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium bg-zinc-100 dark:bg-white/[0.04] hover:bg-zinc-200 dark:hover:bg-white/[0.08] transition-colors"
            >
              <span>View Live Website</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#FF5500]" />
            </Link>

            <div className="px-3 py-2 rounded-xl bg-zinc-100/70 dark:bg-[#09090B]/70 border border-zinc-200 dark:border-white/[0.06] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">{admin?.name}</p>
                <p className="text-[11px] text-zinc-500 truncate">{admin?.email}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="p-1.5 rounded-lg text-zinc-500 hover:text-red-500 hover:bg-red-500/10 transition-colors shrink-0"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 bg-white/85 dark:bg-[#09090B]/85 backdrop-blur-md border-b border-zinc-200 dark:border-white/[0.08] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-zinc-200 dark:border-white/[0.1] text-zinc-600 dark:text-zinc-300"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <span className="font-mono text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {content.school?.name || 'CM SHRI School'} · Content Control Center
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                className="p-2 rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-white dark:bg-[#111115] text-zinc-600 dark:text-zinc-300 hover:border-[#FF5500]"
                aria-label="Toggle admin theme"
                title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
