import { Download, ExternalLink, Printer, X } from 'lucide-react';
import { SERVICE_DISCIPLINES } from '../data/defaultSiteData';
import type { SiteData } from '../types/site';

interface ResumeModalProps {
  isOpen: boolean;
  siteData: SiteData;
  onClose: () => void;
}

export function ResumeModal({ isOpen, siteData, onClose }: ResumeModalProps) {
  if (!isOpen) return null;

  const { profile, skills } = siteData;

  const handleDownloadSummaryTxt = () => {
    const lines = [
      `${profile.studioName} — ${profile.brandName}`,
      `${profile.professionalTitle} | ${profile.location} | ${profile.email}`,
      '',
      'INTRODUCTION',
      profile.aboutIntro,
      '',
      'CORE STUDIO DISCIPLINES',
      ...SERVICE_DISCIPLINES.map((c) => `- ${c.name}: ${c.tagline}`),
      '',
      'SKILLS & TOOLS',
      ...skills.map((s) => `- ${s.name} (${s.levelLabel}): ${s.tools.join(', ')}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'PREMORA-DIGITAL-Prem-Kumar-Resume.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 id="resume-modal-title" className="font-display text-lg font-bold text-slate-950 dark:text-white">
            Resume — {profile.brandName} ({profile.studioName})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close resume preview"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 text-sm text-slate-700 dark:text-slate-300">
          <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-display text-2xl font-bold text-slate-950 dark:text-white">{profile.brandName}</h3>
            <p className="text-blue-600 dark:text-cyan-400 font-medium mt-0.5">{profile.professionalTitle}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {profile.location} · {profile.email} · BCA Student
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-500">Profile</h4>
            <p className="leading-relaxed whitespace-pre-line">{profile.aboutIntro}</p>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-500">Disciplines</h4>
            <ul className="space-y-1.5">
              {SERVICE_DISCIPLINES.map((cat) => (
                <li key={cat.key}>
                  <span className="font-semibold text-slate-900 dark:text-white">{cat.name}:</span> {cat.tagline}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-500">Capabilities &amp; Tools</h4>
            <p className="leading-relaxed">
              {skills.map((s) => `${s.name} (${s.levelLabel})`).join(' · ')}
            </p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#050811] flex flex-wrap items-center justify-end gap-3">
          {profile.resumeUrl && (
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Open Uploaded PDF</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSummaryTxt}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
          >
            <Download className="w-4 h-4" />
            <span>Download Resume Brief</span>
          </button>
        </div>
      </div>
    </div>
  );
}
