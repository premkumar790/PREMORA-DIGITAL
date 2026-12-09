import { ExternalLink, MapPin, Moon, Sun } from 'lucide-react';
import type { SiteProfile, StudioPage } from '../types/site';

const GOOGLE_MAPS_DIRECTIONS_URL =
  'https://www.google.com/maps/dir/?api=1&destination=Phusro%2C+Bokaro%2C+Jharkhand%2C+India';

interface FooterProps {
  profile: SiteProfile;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigatePage: (page: StudioPage) => void;
  onOpenStudio: () => void;
  onOpenResume: () => void;
  onPreview404: () => void;
}

export function Footer({
  profile,
  theme,
  onToggleTheme,
  onNavigatePage,
  onOpenStudio,
  onOpenResume,
  onPreview404,
}: FooterProps) {
  const activeSocials = Object.entries(profile.socialLinks).filter(([, url]) => Boolean(url));

  const pages: { key: StudioPage; label: string }[] = [
    { key: 'home', label: 'Home' },
    { key: 'services', label: 'Services' },
    { key: 'playground', label: 'Playground' },
    { key: 'work', label: 'Selected Work' },
    { key: 'about', label: 'About' },
    { key: 'contact', label: 'Contact' },
  ];

  return (
    <footer className="border-t border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-[#04060C] py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3">
            <div className="font-display text-xl font-extrabold tracking-[0.14em] text-slate-950 dark:text-white">
              {profile.studioName}
            </div>
            <p className="text-xs font-mono text-blue-600 dark:text-cyan-400">{profile.tagline}</p>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
              An all-in-one digital creative and technology studio led by {profile.brandName} ({profile.professionalTitle}).
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <a
                href={`mailto:${profile.email}`}
                className="inline-block text-sm font-medium text-blue-600 dark:text-cyan-400 hover:underline w-fit"
              >
                {profile.email}
              </a>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={GOOGLE_MAPS_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open Google Maps directions to Phusro, Bokaro, Jharkhand, India"
                  className="inline-flex items-center gap-1.5 text-sm text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-400 transition-colors"
                >
                  <MapPin className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0" />
                  <span>Based in Phusro, Jharkhand, India.</span>
                </a>
                <a
                  href={GOOGLE_MAPS_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold tracking-wider uppercase rounded-lg border border-blue-600/35 dark:border-cyan-400/35 text-blue-700 dark:text-cyan-300 hover:bg-blue-600 hover:text-white dark:hover:bg-cyan-400 dark:hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>VIEW OUR LOCATION</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-500">Studio Pages</p>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {pages.map((p) => (
                <li key={p.key}>
                  <button
                    type="button"
                    onClick={() => onNavigatePage(p.key)}
                    className="hover:text-slate-950 dark:hover:text-white transition-colors"
                  >
                    {p.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-500">Controls &amp; Access</p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenResume}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500"
              >
                Resume
              </button>

              <button
                type="button"
                onClick={onOpenStudio}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500"
              >
                Owner Studio
              </button>

              <button
                type="button"
                onClick={onPreview404}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500"
              >
                404 Page
              </button>
            </div>

            {activeSocials.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                {activeSocials.map(([name, url]) => (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="capitalize hover:text-blue-600 dark:hover:text-cyan-400"
                  >
                    {name}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>&copy; {new Date().getFullYear()} {profile.studioName} · {profile.brandName}. All rights reserved.</span>
          <span>{profile.location} · Serving Global Clients</span>
        </div>
      </div>
    </footer>
  );
}
