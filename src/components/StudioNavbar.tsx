import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Download, Menu, Moon, Settings2, Sun, X } from 'lucide-react';
import type { SiteProfile, StudioPage } from '../types/site';

interface StudioNavbarProps {
  profile: SiteProfile;
  currentPage: StudioPage;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigatePage: (page: StudioPage) => void;
  onOpenResume: () => void;
  onOpenStudio: () => void;
}

const PAGES: { key: StudioPage; code: string; label: string }[] = [
  { key: 'home', code: '01', label: 'Home' },
  { key: 'services', code: '02', label: 'Services' },
  { key: 'playground', code: '03', label: 'Playground' },
  { key: 'work', code: '04', label: 'Selected Work' },
  { key: 'about', code: '05', label: 'About' },
  { key: 'contact', code: '06', label: 'Contact' },
];

export function StudioNavbar({
  profile,
  currentPage,
  theme,
  onToggleTheme,
  onNavigatePage,
  onOpenResume,
  onOpenStudio,
}: StudioNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const go = (page: StudioPage) => {
    setMenuOpen(false);
    onNavigatePage(page);
  };

  return (
    <>
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 border-b border-slate-200/80 dark:border-white/10 bg-slate-50/85 dark:bg-[#04060C]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => go('home')}
            className="font-display text-lg font-extrabold tracking-[0.14em] text-slate-950 dark:text-white whitespace-nowrap shrink-0"
          >
            {profile.studioName}
          </button>

          {/* Zone 2: 5 concise single-line page links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Main Navigation">
            {PAGES.filter((p) => p.key !== 'home').map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => go(p.key)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                  currentPage === p.key
                    ? 'text-blue-600 dark:text-cyan-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {p.label === 'Selected Work' ? 'Work' : p.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Primary Action (Full-Screen Animated Menu Overlay Trigger) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open full-screen studio menu"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold tracking-wider uppercase rounded-lg bg-slate-950 text-white dark:bg-white dark:text-slate-950 hover:bg-blue-600 dark:hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Menu className="w-4 h-4" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Animated Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-slate-950/98 text-white flex flex-col justify-between p-6 sm:p-10 lg:p-14 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Studio Navigation Overlay"
          >
            <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
              <span className="font-display text-lg font-extrabold tracking-[0.16em]">
                {profile.studioName}
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close studio menu"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-lg border border-white/20 hover:bg-white/10"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>

            <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 py-10 items-end">
              <nav className="lg:col-span-8 flex flex-col space-y-2" aria-label="Full Screen Navigation">
                {PAGES.map((p, idx) => (
                  <motion.button
                    key={p.key}
                    type="button"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.3 }}
                    onClick={() => go(p.key)}
                    className="group flex items-baseline gap-5 py-2 text-left"
                  >
                    <span className="font-mono text-xs text-cyan-400 tabular-nums">{p.code}</span>
                    <span
                      className={`font-display text-3xl sm:text-5xl font-extrabold tracking-tight transition-colors ${
                        currentPage === p.key
                          ? 'text-blue-400'
                          : 'text-white group-hover:text-cyan-400'
                      }`}
                    >
                      {p.label}
                    </span>
                    <ArrowUpRight className="w-5 h-5 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                  </motion.button>
                ))}
              </nav>

              <div className="lg:col-span-4 space-y-6 border-t lg:border-t-0 lg:border-l border-white/15 pt-6 lg:pt-0 lg:pl-8">
                <div className="space-y-1">
                  <p className="text-xs font-mono text-slate-400">DIRECT INQUIRIES</p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-display text-lg font-bold text-white hover:text-cyan-400 break-all"
                  >
                    {profile.email}
                  </a>
                  <p className="text-xs text-slate-400 mt-1">
                    {profile.brandName} · {profile.location}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-white/20 hover:bg-white/10"
                  >
                    {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenResume();
                    }}
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-white/20 hover:bg-white/10"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Resume</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenStudio();
                    }}
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white"
                  >
                    <Settings2 className="w-3.5 h-3.5" />
                    <span>Owner Studio</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 border-t border-white/10 pt-5">
              <span>{profile.tagline}</span>
              <span>&copy; {new Date().getFullYear()} {profile.studioName}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
