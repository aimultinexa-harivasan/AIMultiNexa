import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { BRAND } from '@shared/curriculum';
import { BrandMark } from './BrandMark';
import { useTheme } from '@/src/context/ThemeContext';
import { useFirebase } from '@/src/context/FirebaseContext';

const NAV_LINKS = [
  { to: '/paths', label: 'Paths' },
  { to: '/library', label: 'Library' },
  { to: '/projects', label: 'Projects' },
  { to: '/blog', label: 'Blog' },
  { to: '/about', label: 'About' },
];

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useFirebase();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isHomeTop = location.pathname === '/' && !scrolled;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-150 ${
        isHomeTop
          ? 'bg-[#070C24]/92 border-b border-transparent'
          : 'bg-white dark:bg-[#070C24] border-b border-[#DDE1F0] dark:border-[#202A52]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-6 sm:px-10">
        {/* Zone 1: Brand mark, name, tagline */}
        <Link
          to="/"
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:rounded-lg"
          aria-label={`${BRAND.name} home`}
        >
          <BrandMark size={36} />
          <span className="flex flex-col leading-none">
            <span
              className={`font-display text-base font-bold tracking-tight ${
                isHomeTop ? 'text-white' : 'text-[#0B1437] dark:text-white'
              }`}
            >
              {BRAND.name}
            </span>
            <span
              className={`mt-1 text-[10px] font-medium tracking-[0.14em] ${
                isHomeTop ? 'text-[#A3ABCC]' : 'text-[#525B7A] dark:text-[#A3ABCC]'
              }`}
            >
              {BRAND.tagline}
            </span>
          </span>
        </Link>

        {/* Zone 2: Primary navigation links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                  isActive
                    ? isHomeTop
                      ? 'border-[#AA88FF] text-white'
                      : 'border-[#2563EB] text-[#0B1437] dark:border-[#AA88FF] dark:text-white'
                    : isHomeTop
                      ? 'border-transparent text-[#A3ABCC] hover:text-white'
                      : 'border-transparent text-[#525B7A] hover:text-[#0B1437] dark:text-[#A3ABCC] dark:hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Theme switch + Sign In action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              isHomeTop
                ? 'border-[#202A52] bg-[#0B1437] text-[#F4F6FC] hover:border-[#AA88FF]/60'
                : 'border-[#DDE1F0] bg-white text-[#0B1437] hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#0B1437] dark:text-[#F4F6FC] dark:hover:border-[#AA88FF]/60'
            }`}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            to="/login"
            className={`hidden sm:inline-flex h-10 items-center rounded-lg border px-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              isHomeTop
                ? 'border-[#202A52] bg-[#0B1437] text-white hover:border-[#AA88FF]/60'
                : 'border-[#DDE1F0] bg-white text-[#0B1437] hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#0B1437] dark:text-white dark:hover:border-[#AA88FF]/60'
            }`}
          >
            {user ? 'Account' : 'Sign in'}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border md:hidden cursor-pointer ${
              isHomeTop
                ? 'border-[#202A52] bg-[#0B1437] text-white'
                : 'border-[#DDE1F0] bg-white text-[#0B1437] dark:border-[#202A52] dark:bg-[#0B1437] dark:text-white'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[#DDE1F0] bg-white px-6 py-4 md:hidden dark:border-[#202A52] dark:bg-[#070C24]"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium ${
                    isActive
                      ? 'bg-[#2563EB]/10 text-[#2563EB] dark:bg-[#AA88FF]/15 dark:text-[#AA88FF]'
                      : 'text-[#0B1437] hover:bg-[#F3F5FC] dark:text-[#F4F6FC] dark:hover:bg-[#0B1437]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="mt-3 pt-3 border-t border-[#DDE1F0] dark:border-[#202A52]">
              <Link
                to="/login"
                className="brand-gradient flex min-h-[44px] items-center justify-center rounded-lg px-4 text-sm font-semibold text-white"
              >
                {user ? 'Account' : 'Sign in'}
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
