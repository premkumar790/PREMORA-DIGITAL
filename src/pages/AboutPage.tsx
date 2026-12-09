import { ArrowRight, Download, Mail, Upload, User } from 'lucide-react';
import type { SiteData, StudioPage } from '../types/site';
import { RevealBlock, TiltCard, MagneticButton } from '../components/MotionPrimitives';
import { SkillsConstellation } from '../components/SkillsConstellation';

interface AboutPageProps {
  siteData: SiteData;
  onOpenResume: () => void;
  onOpenStudio: (tab?: string) => void;
  onNavigatePage: (page: StudioPage) => void;
}

export function AboutPage({ siteData, onOpenResume, onOpenStudio, onNavigatePage }: AboutPageProps) {
  const { profile, skills } = siteData;

  return (
    <div className="min-h-screen pt-10 pb-24">
      {/* Editorial Bio Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 border-b border-slate-200 dark:border-slate-800/80">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <RevealBlock className="lg:col-span-5">
            <TiltCard>
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
                {profile.profilePhotoUrl ? (
                  <img
                    src={profile.profilePhotoUrl}
                    alt={`${profile.brandName} — ${profile.professionalTitle}`}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/5] object-cover object-top"
                  />
                ) : (
                  <div className="aspect-[4/5] flex items-center justify-center text-slate-400">
                    <User className="w-16 h-16" />
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/90 via-black/45 to-transparent text-white flex items-end justify-between gap-3">
                  <div>
                    <p className="font-display font-bold text-lg">{profile.brandName}</p>
                    <p className="text-xs text-slate-300">
                      {profile.professionalTitle} · {profile.location}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenStudio('profile')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                  </button>
                </div>
              </div>
            </TiltCard>
          </RevealBlock>

          <RevealBlock delay={0.08} className="lg:col-span-7 space-y-7">
            <div className="space-y-3">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">
                About The Creator · {profile.studioName}
              </p>
              <h1
                className="font-display font-extrabold tracking-tight text-slate-950 dark:text-white headline-balance leading-[1.04]"
                style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.8rem)' }}
              >
                {profile.aboutHeading}
              </h1>
            </div>

            <div className="space-y-4 text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {profile.aboutIntro}
            </div>

            {/* Education & Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F]">
                <p className="text-xs font-mono text-blue-600 dark:text-cyan-400">EDUCATION</p>
                <p className="font-display font-bold text-base text-slate-950 dark:text-white mt-1">
                  BCA (Bachelor of Computer Applications)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Computer Science, Programming, Databases &amp; Applied Technology — Phusro, Bokaro, Jharkhand, India
                </p>
              </div>

              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F]">
                <p className="text-xs font-mono text-blue-600 dark:text-cyan-400">DIRECT CONTACT</p>
                <a
                  href={`mailto:${profile.email}`}
                  className="font-display font-bold text-sm sm:text-base text-slate-950 dark:text-white hover:text-blue-600 dark:hover:text-cyan-400 mt-1 block break-all"
                >
                  {profile.email}
                </a>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {profile.availabilityStatus}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <MagneticButton
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
              >
                <Download className="w-4 h-4" />
                <span>Download / View Resume</span>
              </MagneticButton>

              <button
                type="button"
                onClick={() => onNavigatePage('contact')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500"
              >
                <Mail className="w-4 h-4" />
                <span>Let&apos;s Collaborate</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Interactive Skills Constellation */}
      <SkillsConstellation skills={skills} onEditSkills={() => onOpenStudio('skills')} />
    </div>
  );
}
