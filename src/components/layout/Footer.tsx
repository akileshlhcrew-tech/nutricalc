import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] mt-20 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12">
          <div className="col-span-2">
            <Link
              to="/"
              className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Nutri<span className="text-emerald-600 dark:text-emerald-400">Calc</span>
            </Link>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
              Understand Your Body. Transform Your Health. Free calorie, body-metric, nutrition, and fitness tools that keep your personal data strictly in your browser.
            </p>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-500 max-w-sm leading-relaxed">
              Educational estimates only — NutriCalc does not diagnose conditions or replace advice from a licensed doctor or registered dietitian.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Calculators</p>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/calorie-calculator" className="hover:text-emerald-600 dark:hover:text-emerald-400">Calorie Calculator</Link></li>
              <li><Link to="/bmi-calculator" className="hover:text-emerald-600 dark:hover:text-emerald-400">BMI Calculator</Link></li>
              <li><Link to="/bmr-calculator" className="hover:text-emerald-600 dark:hover:text-emerald-400">BMR Calculator</Link></li>
              <li><Link to="/tdee-calculator" className="hover:text-emerald-600 dark:hover:text-emerald-400">TDEE Calculator</Link></li>
              <li><Link to="/macro-calculator" className="hover:text-emerald-600 dark:hover:text-emerald-400">Macro Calculator</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Platform</p>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/food-calorie-calculator" className="hover:text-emerald-600 dark:hover:text-emerald-400">Food Database</Link></li>
              <li><Link to="/food-diary" className="hover:text-emerald-600 dark:hover:text-emerald-400">Food Diary</Link></li>
              <li><Link to="/daily-nutrition" className="hover:text-emerald-600 dark:hover:text-emerald-400">Daily Nutrient Targets</Link></li>
              <li><Link to="/water-intake-calculator" className="hover:text-emerald-600 dark:hover:text-emerald-400">Water Intake Calculator</Link></li>
              <li><Link to="/fitness" className="hover:text-emerald-600 dark:hover:text-emerald-400">Fitness Tracker</Link></li>
              <li><Link to="/exercise-library" className="hover:text-emerald-600 dark:hover:text-emerald-400">Exercise Library</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Resources &amp; Contact</p>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/health-knowledge-center" className="hover:text-emerald-600 dark:hover:text-emerald-400">Health Knowledge Center</Link></li>
              <li><Link to="/scientific-references" className="hover:text-emerald-600 dark:hover:text-emerald-400">Scientific References</Link></li>
              <li><Link to="/health-disclaimer" className="hover:text-emerald-600 dark:hover:text-emerald-400">Health Disclaimer</Link></li>
              <li><Link to="/about" className="hover:text-emerald-600 dark:hover:text-emerald-400">About</Link></li>
              <li><Link to="/contact" className="hover:text-emerald-600 dark:hover:text-emerald-400">Contact</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>© {new Date().getFullYear()} NutriCalc. All rights reserved.</span>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>Developer: Akilesh S, Data analyst</span>
            <span aria-hidden="true">·</span>
            <Link to="/weight-loss-planner" className="hover:text-emerald-600 dark:hover:text-emerald-400">Weight Planner</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
