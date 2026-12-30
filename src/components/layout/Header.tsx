import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const PRIMARY_NAV = [
  { label: 'Home', to: '/', end: true },
  { label: 'Calculators', to: '/calculators', end: false },
  { label: 'Nutrition', to: '/food-calorie-calculator', end: false },
  { label: 'Fitness', to: '/fitness', end: false },
  { label: 'Health Knowledge Center', to: '/health-knowledge-center', end: false },
  { label: 'About', to: '/about', end: false },
  { label: 'Contact', to: '/contact', end: false },
];

const DRAWER_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Calculators', to: '/calculators' },
  { label: 'Nutrition', to: '/food-calorie-calculator' },
  { label: 'Daily Food Diary', to: '/food-diary' },
  { label: 'Fitness', to: '/fitness' },
  { label: 'Weight Management', to: '/weight-loss-planner' },
  { label: 'Health Knowledge Center', to: '/health-knowledge-center' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Header() {
  const { theme, toggleTheme, setSearchOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-md no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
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

          {/* Primary desktop navigation (exact 7 links) */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-5 xl:gap-7">
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-emerald-700 dark:text-emerald-400 underline underline-offset-8 decoration-2'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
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
              {DRAWER_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {link.label}
                </Link>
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
