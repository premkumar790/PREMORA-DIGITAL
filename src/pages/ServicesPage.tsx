import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { ALL_SERVICES, SERVICE_DISCIPLINES } from '../data/defaultSiteData';
import type { ServiceDisciplineKey, ServiceItem } from '../types/site';
import { ServiceIcon } from '../components/ServiceIcon';
import { MagneticButton, RevealBlock } from '../components/MotionPrimitives';

interface ServicesPageProps {
  selectedServiceId?: string | null;
  onSelectServiceDetail: (serviceId: string | null) => void;
  onStartInquiry: (serviceLabel: string) => void;
  onGoPlayground: () => void;
}

export function ServicesPage({
  selectedServiceId,
  onSelectServiceDetail,
  onStartInquiry,
  onGoPlayground,
}: ServicesPageProps) {
  const [activeDiscipline, setActiveDiscipline] = useState<'all' | ServiceDisciplineKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredService, setHoveredService] = useState<ServiceItem | null>(ALL_SERVICES[0]);
  const railRef = useRef<HTMLDivElement | null>(null);

  const detailService = selectedServiceId
    ? ALL_SERVICES.find((s) => s.id === selectedServiceId) ?? null
    : null;

  if (detailService) {
    return (
      <div className="min-h-screen pt-10 pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <button
            type="button"
            onClick={() => onSelectServiceDetail(null)}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Services</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-blue-600 dark:text-cyan-400">
                {detailService.disciplineName}
              </p>
              <h1
                className="font-display font-extrabold tracking-tight text-slate-950 dark:text-white headline-balance leading-[1.06]"
                style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.6rem)' }}
              >
                {detailService.title}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                {detailService.shortDescription}
              </p>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  Core Deliverables
                </h2>
                <ul className="space-y-2.5">
                  {detailService.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-200">
                      <Check className="w-4 h-4 text-blue-600 dark:text-cyan-400 mt-1 shrink-0" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <h2 className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  Tools &amp; Approach
                </h2>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  {detailService.tools.join(' · ')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-4">
                <MagneticButton
                  type="button"
                  onClick={() => onStartInquiry(`${detailService.disciplineName} — ${detailService.title}`)}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  <span>Start Project Inquiry</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>

                <button
                  type="button"
                  onClick={onGoPlayground}
                  className="px-5 py-3 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-500"
                >
                  Open Interactive Playground
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
                {detailService.sampleImageUrl ? (
                  <img
                    src={detailService.sampleImageUrl}
                    alt={detailService.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-64 object-cover"
                  />
                ) : (
                  <div className="h-56 p-8 flex flex-col justify-between bg-gradient-to-br from-[#060B18] via-[#0B152C] to-[#1B123C] text-white">
                    <ServiceIcon name={detailService.iconName} className="w-10 h-10 text-cyan-400" />
                    <div>
                      <p className="text-xs font-mono text-blue-300">{detailService.disciplineName}</p>
                      <p className="font-display text-xl font-bold mt-1">{detailService.title}</p>
                    </div>
                  </div>
                )}
                <div className="p-5 bg-white dark:bg-[#0A0F1F] border-t border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-mono uppercase tracking-wider text-slate-500 mb-1">
                    Sample Work Note
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {detailService.samplePreviewNote}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const visibleServices = ALL_SERVICES.filter((s) => {
    const matchDisc = activeDiscipline === 'all' || s.disciplineKey === activeDiscipline;
    if (!matchDisc) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      s.title.toLowerCase().includes(q) ||
      s.shortDescription.toLowerCase().includes(q) ||
      s.disciplineName.toLowerCase().includes(q)
    );
  });

  const scrollRail = (dir: 'left' | 'right') => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir === 'left' ? -380 : 380, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen pt-10 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Editorial Header */}
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">
              Studio Capabilities · 06 Disciplines · 35 Services
            </p>
            <h1
              className="font-display font-extrabold tracking-tight text-slate-950 dark:text-white headline-balance leading-[1.04]"
              style={{ fontSize: 'clamp(2.3rem, 5vw, 4.1rem)' }}
            >
              WHAT WE CAN CREATE.
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Explore our horizontal interactive discipline stream or select any capability below to inspect sample concepts, deliverables, and inquiry options.
            </p>
          </div>

          <div className="w-full lg:w-80 shrink-0 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter capabilities (Power BI, AI, SEO)..."
              aria-label="Filter capabilities"
              className="w-full pl-10 pr-9 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] text-slate-900 dark:text-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </RevealBlock>

        {/* Interactive Horizontal Spotlight Rail */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-mono uppercase tracking-widest text-slate-500">
              Horizontal Capability Stream (Scroll or Use Controls)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollRail('left')}
                aria-label="Scroll services left"
                className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center hover:border-blue-500"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail('right')}
                aria-label="Scroll services right"
                className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center hover:border-blue-500"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={railRef}
            className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory"
          >
            {SERVICE_DISCIPLINES.map((disc) => (
              <button
                key={disc.key}
                type="button"
                onClick={() => setActiveDiscipline(disc.key)}
                className={`snap-start min-w-[290px] sm:min-w-[330px] p-6 rounded-2xl border text-left transition-all ${
                  activeDiscipline === disc.key
                    ? 'border-blue-600 bg-slate-950 text-white dark:bg-[#0D162C]'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] hover:border-blue-500/70'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className={activeDiscipline === disc.key ? 'text-cyan-400' : 'text-blue-600 dark:text-blue-400'}>
                    {disc.code}
                  </span>
                  <span className="text-slate-400">
                    {ALL_SERVICES.filter((s) => s.disciplineKey === disc.key).length} Capabilities
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold mt-4">{disc.name}</h2>
                <p className={`text-xs mt-2 leading-relaxed ${activeDiscipline === disc.key ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400'}`}>
                  {disc.tagline}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Discipline Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveDiscipline('all')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              activeDiscipline === 'all'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            ALL DISCIPLINES ({ALL_SERVICES.length})
          </button>
          {SERVICE_DISCIPLINES.map((disc) => (
            <button
              key={disc.key}
              type="button"
              onClick={() => setActiveDiscipline(disc.key)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
                activeDiscipline === disc.key
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {disc.name}
            </button>
          ))}
        </div>

        {/* Asymmetric Interactive Index + Live Visual Inspector (No Repetitive Card Grid!) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Large-Typography Interactive Service Rows */}
          <div className="lg:col-span-7 divide-y divide-slate-200 dark:divide-slate-800/80 border-t border-b border-slate-200 dark:border-slate-800/80">
            {visibleServices.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <p className="font-display text-lg font-bold">No matching capability found.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveDiscipline('all');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              visibleServices.map((service, index) => (
                <div
                  key={service.id}
                  onMouseEnter={() => setHoveredService(service)}
                  className="group py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:px-2 transition-all"
                >
                  <button
                    type="button"
                    onClick={() => onSelectServiceDetail(service.id)}
                    className="flex items-start sm:items-center gap-4 text-left flex-1 min-w-0"
                  >
                    <span className="font-mono text-xs text-slate-400 tabular-nums w-6 shrink-0">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] font-mono text-blue-600 dark:text-cyan-400">
                        <span>{service.disciplineName}</span>
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors">
                        {service.title}
                      </h3>
                    </div>
                  </button>

                  <div className="flex items-center gap-3 pl-10 sm:pl-0 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectServiceDetail(service.id)}
                      className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                    >
                      Inspect
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartInquiry(`${service.disciplineName} — ${service.title}`)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors"
                    >
                      <span>Inquire</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right: Sticky Live Capability Preview Panel */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            {hoveredService && (
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F]">
                <div className="h-52 bg-slate-950 relative overflow-hidden">
                  {hoveredService.sampleImageUrl ? (
                    <img
                      src={hoveredService.sampleImageUrl}
                      alt={hoveredService.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#060B18] via-[#0B162C] to-[#1E1B4B]">
                      <ServiceIcon name={hoveredService.iconName} className="w-12 h-12 text-cyan-400" />
                    </div>
                  )}
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-cyan-400">
                    <ServiceIcon name={hoveredService.iconName} className="w-4 h-4" />
                    <span>{hoveredService.disciplineName}</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                    {hoveredService.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {hoveredService.shortDescription}
                  </p>
                  <ul className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                    {hoveredService.deliverables.map((d) => (
                      <li key={d} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                        <Check className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400 shrink-0" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectServiceDetail(hoveredService.id)}
                      className="flex-1 py-2.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500"
                    >
                      Open Detail Page
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartInquiry(`${hoveredService.disciplineName} — ${hoveredService.title}`)}
                      className="flex-1 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                    >
                      Start Project
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
