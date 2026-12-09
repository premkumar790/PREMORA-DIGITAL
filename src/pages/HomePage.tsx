import { ArrowDown, ArrowRight, ArrowUpRight, Sparkles, User } from 'lucide-react';
import { motion } from 'motion/react';
import { SERVICE_DISCIPLINES } from '../data/defaultSiteData';
import type { SiteData, StudioPage } from '../types/site';
import { HeroScene3D } from '../components/HeroScene3D';
import { MagneticButton, RevealBlock, TiltCard } from '../components/MotionPrimitives';
import { ProjectVisualPreview } from '../components/ProjectVisualPreview';
import { SkillsConstellation } from '../components/SkillsConstellation';

interface HomePageProps {
  siteData: SiteData;
  theme: 'light' | 'dark';
  onNavigatePage: (page: StudioPage) => void;
  onSelectProject: (id: string) => void;
  onOpenStudio: (tab?: string) => void;
}

const EXPERIENCE_STEPS = [
  {
    code: '01',
    title: 'DISCOVER',
    detail: "Understand the client's vision, goals, raw assets, and business constraints.",
  },
  {
    code: '02',
    title: 'STRATEGIZE',
    detail: 'Find the right digital solution, architecture, and clear milestone roadmap.',
  },
  {
    code: '03',
    title: 'CREATE',
    detail: 'Design, develop, and execute with attention to precision, speed, and polish.',
  },
  {
    code: '04',
    title: 'DELIVER',
    detail: 'Review, improve through structured feedback, and deliver the final project.',
  },
];

export function HomePage({
  siteData,
  theme,
  onNavigatePage,
  onSelectProject,
  onOpenStudio,
}: HomePageProps) {
  const { profile, stats, portfolio, skills } = siteData;

  return (
    <div>
      {/* 1. FULL-SCREEN CINEMATIC HERO */}
      <section className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden border-b border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-[#04060C]">
        <HeroScene3D theme={theme} backdropImageUrl={profile.heroBackdropUrl} />

        {/* Subtle gradient legibility scrim over 3D scene */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-50/92 via-slate-50/75 to-transparent dark:from-[#04060C]/92 dark:via-[#04060C]/72 dark:to-[#04060C]/30"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 flex-1 flex flex-col justify-center">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Hero Typography & Three CTAs */}
            <div className="lg:col-span-8 space-y-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono uppercase tracking-[0.16em] text-blue-600 dark:text-cyan-400"
              >
                <span>{profile.studioName}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.tagline}</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06 }}
                className="font-display font-extrabold tracking-tight text-slate-950 dark:text-white leading-[0.96] whitespace-pre-line"
                style={{ fontSize: 'clamp(2.85rem, 6.5vw, 5.5rem)' }}
              >
                {profile.heroHeadline}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12 }}
                className="text-base sm:text-xl text-slate-700 dark:text-slate-300 max-w-2xl leading-relaxed"
              >
                {profile.heroSubheading}
              </motion.p>

              {/* Three Requested Hero Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.18 }}
                className="flex flex-wrap items-center gap-3.5 pt-2"
              >
                <MagneticButton
                  type="button"
                  onClick={() => onNavigatePage('work')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold tracking-wide text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>EXPLORE OUR WORK</span>
                  <ArrowUpRight className="w-4 h-4" />
                </MagneticButton>

                <MagneticButton
                  type="button"
                  onClick={() => onNavigatePage('services')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold tracking-wide text-slate-900 dark:text-white bg-white/85 dark:bg-white/10 border border-slate-300 dark:border-white/20 hover:border-blue-500 rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>DISCOVER SERVICES</span>
                </MagneticButton>

                <MagneticButton
                  type="button"
                  onClick={() => onNavigatePage('contact')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold tracking-wide text-blue-700 dark:text-cyan-300 border border-blue-600/40 dark:border-cyan-400/40 hover:bg-blue-600/10 rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>LET&apos;S BUILD SOMETHING</span>
                </MagneticButton>
              </motion.div>
            </div>

            {/* Founder Portrait Visual Element */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="lg:col-span-4 flex justify-start lg:justify-end"
            >
              <TiltCard className="w-full max-w-xs">
                <div className="relative rounded-2xl overflow-hidden border border-slate-300/70 dark:border-white/15 bg-slate-900 shadow-2xl">
                  {profile.profilePhotoUrl ? (
                    <img
                      src={profile.profilePhotoUrl}
                      alt={`${profile.brandName} — ${profile.studioName}`}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-[4/5] object-cover object-top"
                    />
                  ) : (
                    <div className="aspect-[4/5] flex items-center justify-center bg-slate-900 text-slate-300">
                      <User className="w-12 h-12" />
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent text-white flex items-end justify-between gap-2">
                    <div>
                      <p className="font-display font-bold text-sm">{profile.brandName}</p>
                      <p className="text-[11px] text-slate-300">{profile.professionalTitle} · {profile.location}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenStudio('profile')}
                      className="text-[11px] font-mono text-cyan-300 hover:underline shrink-0"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          </div>
        </div>

        {/* Bottom Stats + Scroll Indicator */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-8 pt-6 border-t border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-10">
            {stats.map((s) => (
              <div key={s.id}>
                <div className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
                  {s.value}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400">{s.label}</div>
              </div>
            ))}
          </div>

          <a
            href="#playground-portal"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-cyan-400 shrink-0"
          >
            <span>Scroll to Explore</span>
            <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
          </a>
        </div>
      </section>

      {/* 2. THE PLAYGROUND PORTAL */}
      <section id="playground-portal" className="py-20 lg:py-28 border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#060913]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <RevealBlock className="lg:col-span-6 space-y-5">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-cyan-600 dark:text-cyan-400">
                Interactive Digital Exhibition
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 dark:text-white headline-balance leading-[1.05]">
                ENTER THE PLAYGROUND.
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Test live capabilities before you hire: drag AI before/after transformations, play real procedural motion reels, inspect responsive Desktop/Mobile websites, and filter live BI analytics dashboards.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <MagneticButton
                  type="button"
                  onClick={() => onNavigatePage('playground')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 rounded-lg"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>LAUNCH THE PLAYGROUND</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </div>
            </RevealBlock>

            <RevealBlock delay={0.08} className="lg:col-span-6">
              <button
                type="button"
                onClick={() => onNavigatePage('playground')}
                className="group w-full text-left rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 relative"
              >
                <img
                  src="/src/assets/images/playground_after_ai_1796654885459.jpg"
                  alt="Interactive Playground preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-72 sm:h-80 object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="p-5 bg-[#0A0F1F] text-white flex items-center justify-between gap-4 border-t border-slate-800">
                  <div>
                    <p className="text-xs font-mono text-cyan-400">05 LIVE INTERACTIVE LABS</p>
                    <p className="font-display font-bold text-base mt-0.5">
                      AI Image · Video Streams · Web Sandbox · BI Dashboard · Design
                    </p>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-cyan-400 shrink-0" />
                </div>
              </button>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* 3. SELECTED CREATIONS PREVIEW */}
      <section className="py-20 lg:py-28 border-b border-slate-200 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">
                Sample Demonstrations
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                SELECTED CREATIONS
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePage('work')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:underline"
            >
              <span>View All 8 Categories</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {portfolio.slice(0, 3).map((item) => (
              <TiltCard key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelectProject(item.id)}
                  className="group w-full h-full text-left rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] flex flex-col justify-between"
                >
                  <div>
                    <ProjectVisualPreview project={item} heightClass="h-56" />
                    <div className="p-6 space-y-2">
                      <p className="text-xs font-mono text-blue-600 dark:text-cyan-400">
                        {item.category} {item.isSampleDemo ? '· Sample Demo' : ''}
                      </p>
                      <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </button>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SERVICES OVERVIEW */}
      <section className="py-20 lg:py-28 border-b border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-[#060913]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">
                Multidisciplinary Studio
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                WHAT WE CAN CREATE
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePage('services')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:underline"
            >
              <span>Explore All 35 Capabilities</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
            {SERVICE_DISCIPLINES.map((disc) => (
              <button
                key={disc.key}
                type="button"
                onClick={() => onNavigatePage('services')}
                className="w-full py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left group hover:px-2 transition-all"
              >
                <div className="flex items-baseline gap-5">
                  <span className="font-mono text-xs text-slate-400 tabular-nums">{disc.code}</span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors">
                    {disc.name}
                  </h3>
                </div>
                <div className="flex items-center gap-4 pl-9 sm:pl-0">
                  <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md">{disc.tagline}</p>
                  <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-cyan-400 shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE SKILLS CONSTELLATION */}
      <SkillsConstellation skills={skills} onEditSkills={() => onOpenStudio('skills')} />

      {/* 6. THE EXPERIENCE — HORIZONTAL PROCESS TIMELINE */}
      <section className="py-20 lg:py-28 border-b border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-[#060913]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <RevealBlock className="space-y-3 max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">
              The Experience — How We Work
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              FROM VISION TO LAUNCH.
            </h2>
          </RevealBlock>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {EXPERIENCE_STEPS.map((step, i) => (
              <RevealBlock
                key={step.code}
                delay={i * 0.06}
                className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] space-y-4"
              >
                <div className="font-mono text-xs text-blue-600 dark:text-cyan-400 tabular-nums">
                  {step.code} — {step.title}
                </div>
                <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {step.detail}
                </p>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CINEMATIC CONTACT PORTAL CTA */}
      <section className="py-24 lg:py-32 relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-30 dark:opacity-40"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(37, 99, 235, 0.22), rgba(124, 58, 237, 0.14) 45%, transparent 75%)',
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-blue-600 dark:text-cyan-400">
            Client Experience Portal
          </p>
          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-950 dark:text-white headline-balance">
            LET&apos;S CREATE SOMETHING REMARKABLE.
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Ready to launch a website, automate workflows with AI, or turn raw datasets into executive dashboards? Start your project brief directly.
          </p>
          <div className="pt-3">
            <MagneticButton
              type="button"
              onClick={() => onNavigatePage('contact')}
              className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xl shadow-blue-600/25"
            >
              <span>OPEN CONTACT PORTAL</span>
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
}
