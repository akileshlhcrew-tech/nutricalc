import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EXERCISE_LIBRARY } from '../../data/exerciseLibrary';

interface NavDropdownItem {
  label: string;
  to: string;
  description: string;
}

interface NavItem {
  label: string;
  to: string;
  end?: boolean;
  matchPaths?: string[];
  children?: NavDropdownItem[];
}

const PRIMARY_NAV: NavItem[] = [
  { label: 'Home', to: '/', end: true },
  { label: 'Calculators', to: '/calculators', end: false },
  { label: 'Advanced', to: '/advanced', end: false },
  {
    label: 'Nutrition',
    to: '/food-calorie-calculator',
    matchPaths: ['/food-calorie-calculator', '/food-diary', '/daily-nutrition', '/water-intake-calculator', '/macro-calculator'],
    children: [
      { label: 'Food Database', to: '/food-calorie-calculator', description: 'Browse Indian & international foods' },
      { label: 'Food Diary', to: '/food-diary', description: 'Log daily meals and saved plates' },
      { label: 'Daily Nutrient Targets', to: '/daily-nutrition', description: 'Macros, 13 vitamins, 14 minerals & diary sync' },
      { label: 'Water Intake Calculator', to: '/water-intake-calculator', description: 'Personalized hydration estimate & daily tracker' },
      { label: 'Macro Calculator', to: '/macro-calculator', description: 'Protein, carbs, and fat targets' },
    ],
  },
  {
    label: 'Fitness',
    to: '/fitness',
    matchPaths: ['/fitness', '/exercise-library', '/exercise-calorie-calculator'],
    children: [
      { label: 'Fitness Tracker', to: '/fitness', description: 'Log workouts & weekly active minutes' },
      { label: 'Exercise Library', to: '/exercise-library', description: `${EXERCISE_LIBRARY.length} guided exercises with MET estimates` },
      { label: 'Exercise Calorie Calculator', to: '/exercise-calorie-calculator', description: 'Quick workout burn estimate' },
    ],
  },
  { label: 'Health Knowledge Center', to: '/health-knowledge-center', end: false },
  { label: 'Scientific References', to: '/scientific-references', end: false },
  { label: 'About', to: '/about', end: false },
  { label: 'Contact', to: '/contact', end: false },
];

const DRAWER_SECTIONS: Array<{
  label: string;
  to: string;
  subLinks?: Array<{ label: string; to: string }>;
}> = [
  { label: 'Home', to: '/' },
  { label: 'Calculators', to: '/calculators' },
  { label: 'Advanced', to: '/advanced' },
  {
    label: 'Nutrition',
    to: '/food-calorie-calculator',
    subLinks: [
      { label: 'Food Database', to: '/food-calorie-calculator' },
      { label: 'Daily Food Diary', to: '/food-diary' },
      { label: 'Daily Nutrient Targets', to: '/daily-nutrition' },
      { label: 'Water Intake Calculator', to: '/water-intake-calculator' },
      { label: 'Macro Calculator', to: '/macro-calculator' },
    ],
  },
  {
    label: 'Fitness',
    to: '/fitness',
    subLinks: [
      { label: 'Fitness Tracker', to: '/fitness' },
      { label: 'Exercise Library', to: '/exercise-library' },
      { label: 'Exercise Calorie Calculator', to: '/exercise-calorie-calculator' },
    ],
  },
  { label: 'Weight Management', to: '/weight-loss-planner' },
  { label: 'Health Knowledge Center', to: '/health-knowledge-center' },
  { label: 'Scientific References', to: '/scientific-references' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Header() {
  const { theme, toggleTheme, setSearchOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const location = useLocation();

  // Close menus on route change
  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
  }, [location.pathname]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const isGroupActive = (item: NavItem) => {
    if (!item.matchPaths) return false;
    return item.matchPaths.some((p) => location.pathname === p || location.pathname.startsWith(`${p}/`));
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-md no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-4">
          {/* Brand logo & wordmark */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0"
            aria-label="NutriCalc home"
          >
            <img
              src="/nutricalc-icon.png"
              alt="NutriCalc logo"
              width={36}
              height={36}
              className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0 rounded-md dark:bg-white dark:p-0.5"
            />
            <span
              className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A] dark:text-white leading-none"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Nutri<span className="text-emerald-600 dark:text-emerald-400">Calc</span>
            </span>
          </Link>

          {/* Primary desktop navigation */}
          <nav ref={navRef} aria-label="Main navigation" className="hidden lg:flex items-center gap-3.5 xl:gap-5">
            {PRIMARY_NAV.map((item) => {
              if (!item.children) {
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                        isActive
                          ? 'text-emerald-700 dark:text-emerald-400 underline underline-offset-8 decoration-2'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                );
              }

              const active = isGroupActive(item);
              const isOpen = openDropdown === item.label;

              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(item.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onClick={() => setOpenDropdown((cur) => (cur === item.label ? null : item.label))}
                    className={`inline-flex items-center gap-1 text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                      active || isOpen
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isOpen && (
                    <div
                      role="menu"
                      aria-label={`${item.label} submenu`}
                      className="absolute left-0 top-full pt-2 w-72 z-50"
                    >
                      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] shadow-xl p-1.5">
                        {item.children.map((child) => (
                          <Link
                            key={child.to}
                            role="menuitem"
                            to={child.to}
                            onClick={() => setOpenDropdown(null)}
                            className={`block rounded-lg px-3 py-2.5 transition-colors ${
                              location.pathname === child.to
                                ? 'bg-emerald-50 dark:bg-emerald-950/40'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                            }`}
                          >
                            <p className={`text-sm font-medium ${
                              location.pathname === child.to
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-[#0F172A] dark:text-white'
                            }`}>
                              {child.label}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {child.description}
                            </p>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Search, theme toggle & mobile menu */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search (Ctrl+K)"
              title="Search (Ctrl+K)"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end bg-slate-950/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)}>
          <div
            className="w-72 max-w-[85vw] h-full bg-white dark:bg-[#111A2E] border-l border-slate-200 dark:border-slate-800 flex flex-col p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                aria-label="NutriCalc home"
              >
                <img
                  src="/nutricalc-icon.png"
                  alt="NutriCalc logo"
                  width={32}
                  height={32}
                  className="w-8 h-8 object-contain shrink-0 rounded-md dark:bg-white dark:p-0.5"
                />
                <span className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-white leading-none" style={{ fontFamily: 'var(--font-display)' }}>
                  Nutri<span className="text-emerald-600 dark:text-emerald-400">Calc</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto py-4 space-y-1">
              {DRAWER_SECTIONS.map((section) => (
                <div key={section.label}>
                  <Link
                    to={section.to}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      section.to === '/advanced' && location.pathname === '/advanced'
                        ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
                        : 'text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {section.label}
                  </Link>
                  {section.subLinks && (
                    <div className="ml-3 pl-3 border-l border-slate-200 dark:border-slate-700 space-y-0.5 mt-0.5 mb-1.5">
                      {section.subLinks.map((sub) => (
                        <Link
                          key={sub.to}
                          to={sub.to}
                          onClick={() => setMobileOpen(false)}
                          className="block px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <Link
                to="/calorie-calculator"
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
              >
                Calculate My Calories
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
