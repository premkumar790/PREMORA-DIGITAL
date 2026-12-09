import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { DEFAULT_SITE_DATA } from './data/defaultSiteData';
import type { SiteData, StudioPage } from './types/site';
import { StudioNavbar } from './components/StudioNavbar';
import { StudioLoader } from './components/StudioLoader';
import { CustomCursor } from './components/CustomCursor';
import { Footer } from './components/Footer';
import { OwnerStudioModal } from './components/OwnerStudioModal';
import { PremoraAIChat } from './components/PremoraAIChat';
import { ResumeModal } from './components/ResumeModal';
import { NotFoundPage } from './components/NotFoundPage';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { SelectedWorkPage } from './pages/SelectedWorkPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

interface RouteState {
  page: StudioPage;
  detailId: string | null;
}

function parsePathname(pathname: string): RouteState {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/index.html') return { page: 'home', detailId: null };
  if (clean === '/services') return { page: 'services', detailId: null };
  if (clean.startsWith('/services/')) return { page: 'services', detailId: clean.slice('/services/'.length) };
  if (clean === '/playground') return { page: 'playground', detailId: null };
  if (clean === '/work') return { page: 'work', detailId: null };
  if (clean.startsWith('/work/')) return { page: 'work', detailId: clean.slice('/work/'.length) };
  if (clean === '/about') return { page: 'about', detailId: null };
  if (clean === '/contact') return { page: 'contact', detailId: null };
  return { page: 'not-found', detailId: null };
}

function pageToPath(page: StudioPage, detailId: string | null = null): string {
  switch (page) {
    case 'home':
      return '/';
    case 'services':
      return detailId ? `/services/${detailId}` : '/services';
    case 'playground':
      return '/playground';
    case 'work':
      return detailId ? `/work/${detailId}` : '/work';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    default:
      return '/404';
  }
}

export default function App() {
  const [siteData, setSiteData] = useState<SiteData>(DEFAULT_SITE_DATA);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    }
    return 'dark';
  });

  const [route, setRoute] = useState<RouteState>(() =>
    typeof window !== 'undefined' ? parsePathname(window.location.pathname) : { page: 'home', detailId: null }
  );

  const [preselectedService, setPreselectedService] = useState<string>('');
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<string>('profile');
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Sync theme class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('premverse_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Dynamic page titles per route
  useEffect(() => {
    const titles: Record<StudioPage, string> = {
      home: 'PREMORA DIGITAL — Your Vision. Our Digital Innovation. | Prem Kumar',
      services: 'Services — PREMORA DIGITAL',
      playground: 'The Playground — Interactive Labs | PREMORA DIGITAL',
      work: 'Selected Creations — PREMORA DIGITAL',
      about: 'About Prem Kumar — PREMORA DIGITAL',
      contact: 'Contact & Project Brief — PREMORA DIGITAL',
      'not-found': '404 Not Found — PREMORA DIGITAL',
    };
    document.title = titles[route.page];
  }, [route.page]);

  // Load persistent studio content
  useEffect(() => {
    fetch('/api/site-data')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.profile) {
          setSiteData(data);
        }
      })
      .catch(() => {});
  }, []);

  // Browser history popstate listener
  useEffect(() => {
    const handlePop = () => {
      setRoute(parsePathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  // Scroll-to-Top button threshold
  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const navigateTo = useCallback((page: StudioPage, detailId: string | null = null) => {
    const targetPath = pageToPath(page, detailId);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute({ page, detailId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleStartInquiry = useCallback(
    (serviceLabel: string) => {
      setPreselectedService(serviceLabel);
      navigateTo('contact');
    },
    [navigateTo]
  );

  const handleOpenStudio = useCallback((tab = 'profile') => {
    setStudioTab(tab);
    setStudioOpen(true);
  }, []);

  const handleSaveSiteData = useCallback(
    async (updated: SiteData) => {
      if (!authToken) {
        throw new Error('Please unlock Owner Studio before saving.');
      }
      const response = await fetch('/api/site-data', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(updated),
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          setAuthToken(null);
        }
        throw new Error(data.error || 'Failed to save changes.');
      }
      setSiteData(data);
    },
    [authToken]
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-950 dark:bg-[#04060C] dark:text-slate-100 transition-colors duration-200">
      <StudioLoader />
      <CustomCursor />

      <StudioNavbar
        profile={siteData.profile}
        currentPage={route.page}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigatePage={(p) => navigateTo(p)}
        onOpenResume={() => setResumeOpen(true)}
        onOpenStudio={() => handleOpenStudio('profile')}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${route.page}-${route.detailId ?? ''}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            {route.page === 'home' && (
              <HomePage
                siteData={siteData}
                theme={theme}
                onNavigatePage={(p) => navigateTo(p)}
                onSelectProject={(id) => navigateTo('work', id)}
                onOpenStudio={handleOpenStudio}
              />
            )}

            {route.page === 'services' && (
              <ServicesPage
                selectedServiceId={route.detailId}
                onSelectServiceDetail={(id) => navigateTo('services', id)}
                onStartInquiry={handleStartInquiry}
                onGoPlayground={() => navigateTo('playground')}
              />
            )}

            {route.page === 'playground' && (
              <PlaygroundPage
                siteData={siteData}
                onStartInquiry={handleStartInquiry}
              />
            )}

            {route.page === 'work' && (
              <SelectedWorkPage
                projects={siteData.portfolio}
                selectedProjectId={route.detailId}
                onSelectProject={(id) => navigateTo('work', id)}
                onOpenStudio={handleOpenStudio}
                onStartInquiry={handleStartInquiry}
              />
            )}

            {route.page === 'about' && (
              <AboutPage
                siteData={siteData}
                onOpenResume={() => setResumeOpen(true)}
                onOpenStudio={handleOpenStudio}
                onNavigatePage={(p) => navigateTo(p)}
              />
            )}

            {route.page === 'contact' && (
              <ContactPage
                siteData={siteData}
                preselectedService={preselectedService}
                onOpenStudio={handleOpenStudio}
              />
            )}

            {route.page === 'not-found' && (
              <NotFoundPage
                onGoHome={() => navigateTo('home')}
                onExploreServices={() => navigateTo('services')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer
        profile={siteData.profile}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigatePage={(p) => navigateTo(p)}
        onOpenStudio={() => handleOpenStudio('profile')}
        onOpenResume={() => setResumeOpen(true)}
        onPreview404={() => navigateTo('not-found')}
      />

      {showScrollTop && !aiChatOpen && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          className="fixed bottom-21 right-5 z-30 w-10 h-10 rounded-full border border-slate-300 dark:border-white/20 bg-white/95 dark:bg-[#0A0F1F]/95 text-slate-800 dark:text-white shadow-lg hover:border-blue-600 flex items-center justify-center transition-transform hover:-translate-y-0.5"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      <PremoraAIChat
        profile={siteData.profile}
        isOpen={aiChatOpen}
        onOpenChange={setAiChatOpen}
        onStartInquiry={handleStartInquiry}
      />

      <OwnerStudioModal
        isOpen={studioOpen}
        initialTab={studioTab}
        siteData={siteData}
        authToken={authToken}
        onAuthSuccess={(token) => setAuthToken(token)}
        onSaveSiteData={handleSaveSiteData}
        onClose={() => setStudioOpen(false)}
      />

      <ResumeModal
        isOpen={resumeOpen}
        siteData={siteData}
        onClose={() => setResumeOpen(false)}
      />
    </div>
  );
}
