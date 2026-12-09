import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Expand,
  Film,
  Globe,
  Image as ImageIcon,
  Layers,
  Monitor,
  MoveHorizontal,
  Smartphone,
  X,
} from 'lucide-react';
import type { SiteData } from '../types/site';
import { ProceduralVideoPlayer } from '../components/ProceduralVideoPlayer';
import { MagneticButton, RevealBlock } from '../components/MotionPrimitives';

interface PlaygroundPageProps {
  siteData: SiteData;
  onStartInquiry: (topic: string) => void;
}

type LabTab = 'ai-image' | 'ai-video' | 'website' | 'analytics' | 'design';

const ANALYTICS_DATA = {
  'All Regions': {
    revenue: 148400,
    orders: 1240,
    conversion: 4.8,
    margin: 34.2,
    monthly: [
      { label: 'Jul', value: 18200 },
      { label: 'Aug', value: 21400 },
      { label: 'Sep', value: 19800 },
      { label: 'Oct', value: 26500 },
      { label: 'Nov', value: 29400 },
      { label: 'Dec', value: 33100 },
    ],
    insight: 'Q4 revenue accelerated +24.8% driven by repeat digital retainers and bundle conversions.',
  },
  'North America': {
    revenue: 68200,
    orders: 510,
    conversion: 5.2,
    margin: 36.5,
    monthly: [
      { label: 'Jul', value: 8400 },
      { label: 'Aug', value: 9800 },
      { label: 'Sep', value: 9200 },
      { label: 'Oct', value: 12400 },
      { label: 'Nov', value: 13600 },
      { label: 'Dec', value: 14800 },
    ],
    insight: 'Highest average order value ($133.7) with strong Q4 retention in digital campaign tiers.',
  },
  Europe: {
    revenue: 46800,
    orders: 392,
    conversion: 4.6,
    margin: 33.4,
    monthly: [
      { label: 'Jul', value: 5800 },
      { label: 'Aug', value: 6900 },
      { label: 'Sep', value: 6400 },
      { label: 'Oct', value: 8200 },
      { label: 'Nov', value: 9100 },
      { label: 'Dec', value: 10400 },
    ],
    insight: 'Steady organic growth following localized landing page optimization in Q3.',
  },
  'India & APAC': {
    revenue: 33400,
    orders: 338,
    conversion: 4.4,
    margin: 31.1,
    monthly: [
      { label: 'Jul', value: 4000 },
      { label: 'Aug', value: 4700 },
      { label: 'Sep', value: 4200 },
      { label: 'Oct', value: 5900 },
      { label: 'Nov', value: 6700 },
      { label: 'Dec', value: 7900 },
    ],
    insight: 'Fastest volume velocity (+41% order growth between September and December).',
  },
};

function AnimatedCounter({ target, prefix = '', suffix = '', decimals = 0 }: { target: number; prefix?: string; suffix?: string; decimals?: number }) {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    let startVal = 0;
    const startTime = performance.now();
    const duration = 550;
    let raf = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startVal + (target - startVal) * eased;
      setDisplay(current);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString();

  return (
    <span className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function PlaygroundPage({ siteData, onStartInquiry }: PlaygroundPageProps) {
  const [activeLab, setActiveLab] = useState<LabTab>('ai-image');

  // Lab A: Before/After slider & Lightbox
  const [sliderPos, setSliderPos] = useState(52);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; title: string; caption: string } | null>(null);

  // Lab B: Video Reel Selection
  const [selectedReelIdx, setSelectedReelIdx] = useState(0);

  // Lab C: Website Sandbox
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [sandboxAccent, setSandboxAccent] = useState<'blue' | 'violet' | 'cyan'>('blue');
  const [sandboxTab, setSandboxTab] = useState<'overview' | 'metrics'>('overview');

  // Lab D: Data Analytics Dashboard
  const [selectedRegion, setSelectedRegion] = useState<keyof typeof ANALYTICS_DATA>('All Regions');

  const activeMetrics = ANALYTICS_DATA[selectedRegion];
  const maxMonthVal = useMemo(
    () => Math.max(...activeMetrics.monthly.map((m) => m.value)),
    [activeMetrics]
  );

  const labs: { key: LabTab; code: string; label: string; icon: typeof ImageIcon }[] = [
    { key: 'ai-image', code: 'A', label: 'AI Image Showcase', icon: ImageIcon },
    { key: 'ai-video', code: 'B', label: 'AI Video Showcase', icon: Film },
    { key: 'website', code: 'C', label: 'Website Experience', icon: Globe },
    { key: 'analytics', code: 'D', label: 'Data Analytics Lab', icon: BarChart3 },
    { key: 'design', code: 'E', label: 'Creative Design', icon: Layers },
  ];

  const aiGallery = [
    {
      src: '/src/assets/images/playground_after_ai_1796654885459.jpg',
      title: 'Terra Matte Commercial Campaign',
      caption: 'Sample Demo · AI Environment Synthesis & Rim Lighting Direction',
    },
    {
      src: '/src/assets/images/demo_ai_creative_1796653973720.jpg',
      title: 'Obsidian Acoustics Product Study',
      caption: 'Sample Demo · Commercial Hardware Studio Render',
    },
    {
      src: '/src/assets/images/showcase_ai_architecture_1796654885735.jpg',
      title: 'Luminous Pavilion Spatial Concept',
      caption: 'Sample Demo · Volumetric Architectural Concept Art',
    },
  ];

  const creativeDesigns = [
    {
      src: '/src/assets/images/showcase_brand_poster_1796654885969.jpg',
      type: 'Exhibition Poster',
      title: 'Swiss Geometric Grid Print',
      caption: 'Sample Demo · Typographic Hierarchy & Print Composition',
    },
    {
      src: '/src/assets/images/demo_ai_creative_1796653973720.jpg',
      type: 'YouTube Thumbnail / Ad Key Visual',
      title: 'High-Contrast Tech Launch Creative',
      caption: 'Sample Demo · Mobile-Legible Focal Lighting',
    },
    {
      src: '/src/assets/images/demo_web_design_1796653973363.jpg',
      type: 'Brand & Social System',
      title: 'Arche Editorial Identity Deck',
      caption: 'Sample Demo · Monochromatic & Electric Blue Brand System',
    },
  ];

  return (
    <div className="min-h-screen pt-10 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Exhibition Header */}
        <RevealBlock className="space-y-4 max-w-3xl">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-cyan-600 dark:text-cyan-400">
            Interactive Digital Exhibition · Sample Labs
          </p>
          <h1
            className="font-display font-extrabold tracking-tight text-slate-950 dark:text-white headline-balance leading-[1.03]"
            style={{ fontSize: 'clamp(2.4rem, 5vw, 4.25rem)' }}
          >
            THE PLAYGROUND
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Experience capabilities directly rather than reading static claims. Test the AI image transformer, live HTML5 video streams, responsive web sandbox, interactive BI analytics, and design showcase below.
          </p>
        </RevealBlock>

        {/* Exhibition Selector Bar */}
        <div
          role="tablist"
          aria-label="Playground Interactive Experiences"
          className="flex items-center gap-2 overflow-x-auto pb-3 border-b border-slate-200 dark:border-slate-800"
        >
          {labs.map((lab) => {
            const Icon = lab.icon;
            const active = activeLab === lab.key;
            return (
              <button
                key={lab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveLab(lab.key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                    : 'bg-white dark:bg-[#0A0F1F] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-blue-500'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>
                  {lab.code}. {lab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* LAB A: AI IMAGE SHOWCASE */}
        {activeLab === 'ai-image' && (
          <div className="space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-5">
                <p className="text-xs font-mono uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                  Interactive Before / After Comparison
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
                  From Raw Reference Photo to Commercial Campaign Asset
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  Drag the comparison slider across the frame to inspect how a flat smartphone/tabletop product snapshot transforms into atmospheric volcanic-stone studio lighting.
                </p>
                <div className="space-y-2 pt-2">
                  <label htmlFor="before-after-range" className="flex justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                    <span>RAW REFERENCE</span>
                    <span className="tabular-nums">{sliderPos}%</span>
                    <span>AI STUDIO DIRECTION</span>
                  </label>
                  <input
                    id="before-after-range"
                    type="range"
                    min={5}
                    max={95}
                    value={sliderPos}
                    onChange={(e) => setSliderPos(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
                <MagneticButton
                  type="button"
                  onClick={() => onStartInquiry('AI & CREATIVE — AI Image Generation')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  <span>Commission AI Product Visuals</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </div>

              <div className="lg:col-span-7">
                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 select-none bg-slate-950">
                  {/* After Image (Full Base) */}
                  <img
                    src="/src/assets/images/playground_after_ai_1796654885459.jpg"
                    alt="AI transformed commercial campaign product shot"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  {/* Before Image (Clipped) */}
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                  >
                    <img
                      src="/src/assets/images/playground_before_raw_1796654884259.jpg"
                      alt="Unedited raw product reference photo"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {/* Vertical Divider Line */}
                  <div
                    className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)] pointer-events-none"
                    style={{ left: `${sliderPos}%` }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-slate-950/90 border border-white/60 text-white flex items-center justify-center shadow-lg">
                      <MoveHorizontal className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="absolute top-3 left-3 px-2.5 py-1 text-[11px] font-mono bg-black/70 text-white rounded">
                    RAW INPUT
                  </div>
                  <div className="absolute top-3 right-3 px-2.5 py-1 text-[11px] font-mono bg-blue-600/85 text-white rounded">
                    AI OUTPUT
                  </div>
                </div>
              </div>
            </div>

            {/* Gallery Strip */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  AI Visual Exhibition (Click Any Frame for Fullscreen)
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">Sample Demo Assets</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {aiGallery.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setLightboxImage(item)}
                    className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 text-left bg-slate-950"
                  >
                    <img
                      src={item.src}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent p-4 flex flex-col justify-end">
                      <div className="flex items-center justify-between gap-2 text-white">
                        <div>
                          <p className="font-display text-sm font-bold">{item.title}</p>
                          <p className="text-[11px] text-slate-300">{item.caption}</p>
                        </div>
                        <Expand className="w-4 h-4 text-cyan-300 shrink-0" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* LAB B: AI VIDEO SHOWCASE */}
        {activeLab === 'ai-video' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              {siteData.videoReels[selectedReelIdx] && (
                <ProceduralVideoPlayer reel={siteData.videoReels[selectedReelIdx]} />
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Powered by a real HTML5 &lt;video&gt; stream with live procedural motion synthesis. Replace with your own MP4/WebM demo clips anytime inside Owner Studio.
              </p>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                Select Motion Category
              </h2>
              <div className="space-y-3">
                {siteData.videoReels.map((reel, idx) => (
                  <button
                    key={reel.id}
                    type="button"
                    onClick={() => setSelectedReelIdx(idx)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      selectedReelIdx === idx
                        ? 'border-blue-600 bg-blue-600/10 dark:bg-blue-500/10'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] hover:border-slate-400 dark:hover:border-slate-600'
                    }`}
                  >
                    <p className="text-xs font-mono text-blue-600 dark:text-blue-400">{reel.category}</p>
                    <p className="font-display font-bold text-base text-slate-950 dark:text-white mt-0.5">
                      {reel.title}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {reel.description}
                    </p>
                  </button>
                ))}
              </div>

              <MagneticButton
                type="button"
                onClick={() => onStartInquiry('AI & CREATIVE — AI Video Generation')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
              >
                <span>Request Custom AI Video</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
            </div>
          </div>
        )}

        {/* LAB C: WEBSITE EXPERIENCE */}
        {activeLab === 'website' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                  Interactive Responsive Website Sandbox
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Switch between Desktop and Mobile viewports and interact with the live preview layout below.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F]">
                  <button
                    type="button"
                    onClick={() => setPreviewViewport('desktop')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
                      previewViewport === 'desktop'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewViewport('mobile')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
                      previewViewport === 'mobile'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile (375px)</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F]">
                  {(['blue', 'violet', 'cyan'] as const).map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSandboxAccent(color)}
                      aria-label={`Set preview accent to ${color}`}
                      className={`w-4 h-4 rounded-full transition-transform ${
                        color === 'blue' ? 'bg-blue-500' : color === 'violet' ? 'bg-violet-500' : 'bg-cyan-400'
                      } ${sandboxAccent === color ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : ''}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Device Frame */}
            <div className="p-4 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#070B16] flex justify-center">
              <div
                className={`rounded-xl overflow-hidden border border-slate-700 bg-[#050811] text-white transition-all duration-300 shadow-2xl ${
                  previewViewport === 'mobile' ? 'w-[375px] max-w-full' : 'w-full'
                }`}
              >
                {/* Mock Browser Chrome */}
                <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>preview · studio-concept.app</span>
                  <span>{previewViewport === 'mobile' ? '375 × 667' : '1440 × 820'}</span>
                </div>

                {/* Live Interactive Micro-Site Inside Sandbox */}
                <div className="p-6 sm:p-8 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <span className="font-display font-bold tracking-wider text-sm">NOVA ARCHITECTS</span>
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setSandboxTab('overview')}
                        className={`px-2.5 py-1 rounded ${
                          sandboxTab === 'overview' ? 'bg-white text-slate-950 font-semibold' : 'text-slate-400'
                        }`}
                      >
                        Overview
                      </button>
                      <button
                        type="button"
                        onClick={() => setSandboxTab('metrics')}
                        className={`px-2.5 py-1 rounded ${
                          sandboxTab === 'metrics' ? 'bg-white text-slate-950 font-semibold' : 'text-slate-400'
                        }`}
                      >
                        Specs
                      </button>
                    </div>
                  </div>

                  {sandboxTab === 'overview' ? (
                    <div className={`grid gap-6 items-center ${previewViewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
                      <div className={previewViewport === 'mobile' ? 'space-y-3' : 'col-span-7 space-y-4'}>
                        <p
                          className={`text-[11px] font-mono uppercase tracking-widest ${
                            sandboxAccent === 'blue'
                              ? 'text-blue-400'
                              : sandboxAccent === 'violet'
                              ? 'text-violet-400'
                              : 'text-cyan-400'
                          }`}
                        >
                          SAMPLE INTERACTIVE PROTOTYPE
                        </p>
                        <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                          Clean Architecture Meets High-Velocity Conversion
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          Responsive grid layout engineered in React &amp; Tailwind CSS with fluid breakpoints and accessible interactive controls.
                        </p>
                        <button
                          type="button"
                          onClick={() => onStartInquiry('WEB DEVELOPMENT — Business Websites')}
                          className={`px-4 py-2 text-xs font-semibold rounded-lg text-white ${
                            sandboxAccent === 'blue'
                              ? 'bg-blue-600 hover:bg-blue-500'
                              : sandboxAccent === 'violet'
                              ? 'bg-violet-600 hover:bg-violet-500'
                              : 'bg-cyan-600 hover:bg-cyan-500'
                          }`}
                        >
                          Build My Website
                        </button>
                      </div>

                      <div className={previewViewport === 'mobile' ? '' : 'col-span-5'}>
                        <img
                          src="/src/assets/images/demo_web_design_1796653973363.jpg"
                          alt="Responsive layout demonstration"
                          referrerPolicy="no-referrer"
                          className="w-full h-44 object-cover rounded-lg border border-slate-800"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4">
                      {[
                        { k: 'Stack', v: 'React + TypeScript' },
                        { k: 'Styling', v: 'Tailwind CSS v4' },
                        { k: 'Responsiveness', v: 'Mobile to 4K' },
                      ].map((item) => (
                        <div key={item.k} className="p-4 rounded-lg bg-slate-900 border border-slate-800">
                          <div className="text-[11px] text-slate-400">{item.k}</div>
                          <div className="font-display font-semibold text-sm mt-1">{item.v}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LAB D: DATA ANALYTICS EXPERIENCE */}
        {activeLab === 'analytics' && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                  Interactive Demo Dataset · Sample BI Dashboard
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white mt-1">
                  Regional Performance &amp; Margin Explorer
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(Object.keys(ANALYTICS_DATA) as (keyof typeof ANALYTICS_DATA)[]).map((region) => (
                  <button
                    key={region}
                    type="button"
                    onClick={() => setSelectedRegion(region)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
                      selectedRegion === region
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {region}
                  </button>
                ))}
              </div>
            </div>

            {/* Animated KPI Counters */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F]">
                <p className="text-xs text-slate-500 dark:text-slate-400">Sample Revenue (6M)</p>
                <p className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white mt-1">
                  <AnimatedCounter target={activeMetrics.revenue} prefix="$" />
                </p>
              </div>
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F]">
                <p className="text-xs text-slate-500 dark:text-slate-400">Sample Orders</p>
                <p className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white mt-1">
                  <AnimatedCounter target={activeMetrics.orders} />
                </p>
              </div>
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F]">
                <p className="text-xs text-slate-500 dark:text-slate-400">Conversion Rate</p>
                <p className="font-display text-2xl sm:text-3xl font-bold text-blue-600 dark:text-cyan-400 mt-1">
                  <AnimatedCounter target={activeMetrics.conversion} suffix="%" decimals={1} />
                </p>
              </div>
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F]">
                <p className="text-xs text-slate-500 dark:text-slate-400">Operating Margin</p>
                <p className="font-display text-2xl sm:text-3xl font-bold text-violet-600 dark:text-violet-400 mt-1">
                  <AnimatedCounter target={activeMetrics.margin} suffix="%" decimals={1} />
                </p>
              </div>
            </div>

            {/* Chart + Insights */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-base text-slate-950 dark:text-white">
                    Monthly Revenue Trend ({selectedRegion})
                  </h3>
                  <span className="text-xs font-mono text-slate-500">JUL – DEC SAMPLE</span>
                </div>

                <div className="h-56 flex items-end gap-3 sm:gap-5 pt-6">
                  {activeMetrics.monthly.map((bar) => {
                    const pct = Math.round((bar.value / maxMonthVal) * 100);
                    return (
                      <div key={bar.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          ${(bar.value / 1000).toFixed(1)}k
                        </span>
                        <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-t-lg h-40 flex items-end overflow-hidden">
                          <div
                            className="w-full rounded-t-lg bg-gradient-to-t from-blue-600 via-blue-500 to-cyan-400 transition-all duration-500 group-hover:brightness-110"
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{bar.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-4 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <p className="text-xs font-mono uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                    Executive Summary
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                    Key Analytical Takeaway
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeMetrics.insight}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Need a real Power BI, Excel, SQL, or Python dashboard built on your company data?
                  </p>
                  <MagneticButton
                    type="button"
                    onClick={() => onStartInquiry('DATA & ANALYTICS — Power BI')}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                  >
                    <span>Request Custom Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </MagneticButton>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LAB E: CREATIVE DESIGN SHOWCASE */}
        {activeLab === 'design' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                  Creative Design Gallery
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Logo geometry, exhibition posters, YouTube thumbnails, and marketing creatives (sample demonstrations).
                </p>
              </div>
              <MagneticButton
                type="button"
                onClick={() => onStartInquiry('GRAPHIC DESIGN — Logo Design')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
              >
                <span>Commission Design Pack</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {creativeDesigns.map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setLightboxImage(item)}
                  className="group text-left rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F]"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-slate-950">
                    <img
                      src={item.src}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 space-y-1.5">
                    <p className="text-xs font-mono text-blue-600 dark:text-blue-400">{item.type}</p>
                    <h3 className="font-display font-bold text-lg text-slate-950 dark:text-white">{item.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{item.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
        >
          <div className="max-w-5xl w-full space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-white">
              <div>
                <h3 className="font-display text-lg font-bold">{lightboxImage.title}</h3>
                <p className="text-xs text-slate-300">{lightboxImage.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close fullscreen preview"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={lightboxImage.src}
              alt={lightboxImage.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[78vh] object-contain rounded-xl border border-white/10"
            />
          </div>
        </div>
      )}
    </div>
  );
}
