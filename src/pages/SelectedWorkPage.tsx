import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Expand, FolderPlus, X } from 'lucide-react';
import { CREATION_CATEGORIES } from '../data/defaultSiteData';
import type { CreationCategory, CreationProject } from '../types/site';
import { ProjectVisualPreview } from '../components/ProjectVisualPreview';
import { MagneticButton, RevealBlock, TiltCard } from '../components/MotionPrimitives';

interface SelectedWorkPageProps {
  projects: CreationProject[];
  selectedProjectId?: string | null;
  onSelectProject: (id: string | null) => void;
  onOpenStudio: (tab?: string) => void;
  onStartInquiry: (topic: string) => void;
}

export function SelectedWorkPage({
  projects,
  selectedProjectId,
  onSelectProject,
  onOpenStudio,
  onStartInquiry,
}: SelectedWorkPageProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | CreationCategory>('All');
  const [fullscreenProject, setFullscreenProject] = useState<CreationProject | null>(null);

  const detailProject = selectedProjectId
    ? projects.find((p) => p.id === selectedProjectId) ?? null
    : null;

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  if (detailProject) {
    return (
      <div className="min-h-screen pt-10 pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <button
            type="button"
            onClick={() => onSelectProject(null)}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-400"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Selected Creations</span>
          </button>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-blue-600 dark:text-cyan-400">
              <span>{detailProject.category}</span>
              {detailProject.isSampleDemo && (
                <>
                  <span>·</span>
                  <span>SAMPLE DEMONSTRATION (EDITABLE IN STUDIO)</span>
                </>
              )}
            </div>
            <h1
              className="font-display font-extrabold tracking-tight text-slate-950 dark:text-white headline-balance leading-[1.06]"
              style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.6rem)' }}
            >
              {detailProject.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              {detailProject.description}
            </p>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <ProjectVisualPreview project={detailProject} heightClass="h-72 sm:h-[420px]" />
            <button
              type="button"
              onClick={() => setFullscreenProject(detailProject)}
              className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-black/75 hover:bg-blue-600 rounded-lg backdrop-blur-sm transition-colors"
            >
              <Expand className="w-3.5 h-3.5" />
              <span>Fullscreen Preview</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] space-y-2">
              <p className="text-xs font-mono uppercase tracking-wider text-slate-500">Objective</p>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {detailProject.challenge || detailProject.description}
              </p>
            </div>
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] space-y-2">
              <p className="text-xs font-mono uppercase tracking-wider text-slate-500">Execution &amp; Approach</p>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {detailProject.solution || 'Crafted with clean architecture, sharp visual hierarchy, and verifiable deliverables.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
            <div className="text-sm text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-white">Tools Used: </span>
              {detailProject.tools.join(' · ')}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {detailProject.liveUrl && (
                <a
                  href={detailProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500"
                >
                  <span>View Live Project</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
              <MagneticButton
                type="button"
                onClick={() => onStartInquiry(`${detailProject.category} — Similar to "${detailProject.title}"`)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
              >
                <span>Build Something Similar</span>
                <ArrowUpRight className="w-4 h-4" />
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-10 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">
              Cinematic Creation Archive · Sample Demonstrations
            </p>
            <h1
              className="font-display font-extrabold tracking-tight text-slate-950 dark:text-white headline-balance leading-[1.04]"
              style={{ fontSize: 'clamp(2.3rem, 5vw, 4.1rem)' }}
            >
              SELECTED CREATIONS
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Projects currently listed below are clearly labelled sample demonstrations illustrating capability across all 8 disciplines. Upload your actual projects anytime via Owner Studio.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenStudio('portfolio')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A0F1F] hover:border-blue-500 whitespace-nowrap shrink-0"
          >
            <FolderPlus className="w-4 h-4" />
            <span>Manage Creations</span>
          </button>
        </RevealBlock>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 border-b border-slate-200 dark:border-slate-800">
          {CREATION_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Asymmetric Editorial Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((project, index) => (
            <TiltCard
              key={project.id}
              className={index === 0 && activeCategory === 'All' ? 'md:col-span-2' : ''}
            >
              <article className="group h-full flex flex-col justify-between rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] hover:border-blue-500/70 transition-colors">
                <div>
                  <div className="relative overflow-hidden">
                    <ProjectVisualPreview
                      project={project}
                      heightClass={index === 0 && activeCategory === 'All' ? 'h-72 sm:h-80' : 'h-56'}
                    />
                    <button
                      type="button"
                      onClick={() => setFullscreenProject(project)}
                      aria-label={`Fullscreen preview of ${project.title}`}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity absolute top-3 right-3 p-2 rounded-lg bg-black/75 text-white hover:bg-blue-600"
                    >
                      <Expand className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono text-blue-600 dark:text-cyan-400">{project.category}</span>
                      {project.isSampleDemo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Sample Demo</span>
                        </>
                      )}
                    </div>

                    <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors">
                      {project.title}
                    </h2>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {project.description}
                    </p>

                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                      <span className="font-medium text-slate-700 dark:text-slate-300">Tools: </span>
                      {project.tools.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => onSelectProject(project.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:underline"
                  >
                    <span>Open Project Detail</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>

                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    >
                      View Live
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setFullscreenProject(project)}
                      className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    >
                      Fullscreen
                    </button>
                  )}
                </div>
              </article>
            </TiltCard>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {fullscreenProject && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          onClick={() => setFullscreenProject(null)}
        >
          <div className="max-w-4xl w-full space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-white">
              <div>
                <p className="text-xs font-mono text-cyan-400">
                  {fullscreenProject.category} {fullscreenProject.isSampleDemo ? '· Sample Demo' : ''}
                </p>
                <h3 className="font-display text-xl font-bold">{fullscreenProject.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setFullscreenProject(null)}
                aria-label="Close fullscreen"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden border border-white/15">
              <ProjectVisualPreview project={fullscreenProject} heightClass="h-[65vh]" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
