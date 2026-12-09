import { useState } from 'react';
import { BarChart3, FileSpreadsheet, Layers, MapPin, Play } from 'lucide-react';
import type { CreationProject } from '../types/site';

export function ProjectVisualPreview({ project, heightClass = 'h-56' }: { project: CreationProject; heightClass?: string }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (project.videoUrl) {
    return (
      <div className={`relative w-full ${heightClass} overflow-hidden bg-slate-950`}>
        <video
          src={project.videoUrl}
          muted
          loop
          playsInline
          autoPlay
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  if (project.imageUrl && !imgFailed) {
    return (
      <div className={`relative w-full ${heightClass} overflow-hidden bg-slate-950`}>
        <img
          src={project.imageUrl}
          alt={project.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    );
  }

  const preset = project.visualPreset;

  if (preset === 'powerbi') {
    return (
      <div className={`w-full ${heightClass} bg-[#060B18] p-5 flex flex-col justify-between text-slate-100 border-b border-slate-800`}>
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>POWER BI · SAMPLE MODEL</span>
          <BarChart3 className="w-4 h-4 text-cyan-400" aria-hidden="true" />
        </div>
        <div className="grid grid-cols-3 gap-2.5 my-2">
          <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800">
            <div className="text-[10px] text-slate-400">Regions</div>
            <div className="text-sm font-semibold tabular-nums text-white mt-0.5">4 Zones</div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800">
            <div className="text-[10px] text-slate-400">DAX</div>
            <div className="text-sm font-semibold tabular-nums text-cyan-400 mt-0.5">Dynamic</div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800">
            <div className="text-[10px] text-slate-400">Slicers</div>
            <div className="text-sm font-semibold tabular-nums text-white mt-0.5">Active</div>
          </div>
        </div>
        <div className="flex items-end gap-1.5 h-16 pt-2">
          {[42, 68, 54, 84, 72, 94, 65, 88].map((pct, idx) => (
            <div
              key={idx}
              className="flex-1 rounded-t bg-gradient-to-t from-blue-600 to-cyan-400"
              style={{ height: `${pct}%`, opacity: idx % 2 === 0 ? 0.65 : 1 }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (preset === 'excel') {
    return (
      <div className={`w-full ${heightClass} bg-slate-900 p-5 flex flex-col justify-between text-slate-100 border-b border-slate-800`}>
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>EXCEL WORKBOOK · SAMPLE</span>
          <FileSpreadsheet className="w-4 h-4 text-emerald-400" aria-hidden="true" />
        </div>
        <div className="rounded-lg border border-slate-800 overflow-hidden text-[11px] font-mono">
          <div className="grid grid-cols-4 bg-slate-800/80 text-slate-300 px-3 py-1.5">
            <span>SKU</span>
            <span>Category</span>
            <span className="text-right">Units</span>
            <span className="text-right">Status</span>
          </div>
          {[
            ['A-104', 'Hardware', '128', 'Clean'],
            ['B-209', 'Services', '064', 'Verified'],
            ['C-312', 'Digital', '240', 'Pivot OK'],
          ].map((row) => (
            <div key={row[0]} className="grid grid-cols-4 px-3 py-1.5 border-t border-slate-800/80 text-slate-300 tabular-nums">
              <span className="text-cyan-400">{row[0]}</span>
              <span>{row[1]}</span>
              <span className="text-right">{row[2]}</span>
              <span className="text-right text-emerald-400">{row[3]}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (preset === 'graphic') {
    return (
      <div className={`w-full ${heightClass} bg-gradient-to-br from-slate-950 via-[#0F172A] to-[#1E1B4B] p-5 flex flex-col justify-between text-white border-b border-slate-800`}>
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>BRAND SUITE · SAMPLE</span>
          <Layers className="w-4 h-4 text-violet-400" aria-hidden="true" />
        </div>
        <div className="grid grid-cols-12 gap-3 items-center my-auto">
          <div className="col-span-5 aspect-square rounded-xl border border-white/15 bg-white/5 flex items-center justify-center">
            <span className="font-display text-2xl font-bold tracking-tighter">PD</span>
          </div>
          <div className="col-span-7 space-y-2">
            <div className="h-3 w-4/5 rounded bg-white/80" />
            <div className="h-2 w-3/5 rounded bg-white/30" />
            <div className="flex gap-2 pt-2">
              <div className="w-6 h-6 rounded bg-blue-500" />
              <div className="w-6 h-6 rounded bg-violet-500" />
              <div className="w-6 h-6 rounded bg-cyan-400" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (preset === 'video') {
    return (
      <div className={`w-full ${heightClass} bg-[#050811] p-5 flex flex-col justify-between text-white border-b border-slate-800`}>
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>TIMELINE CUT · SAMPLE</span>
          <span>9:16 / 16:9</span>
        </div>
        <div className="flex items-center justify-center my-auto">
          <div className="w-12 h-12 rounded-full border border-cyan-400/50 bg-blue-500/15 flex items-center justify-center">
            <Play className="w-5 h-5 text-cyan-400 ml-0.5" aria-hidden="true" />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="h-2.5 rounded bg-gradient-to-r from-blue-600 to-cyan-400 w-full" />
          <div className="grid grid-cols-4 gap-1.5">
            <div className="h-2 rounded bg-violet-500/70 col-span-2" />
            <div className="h-2 rounded bg-slate-700 col-span-2" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full ${heightClass} bg-[#080D1B] p-5 flex flex-col justify-between text-slate-100 border-b border-slate-800`}>
      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span>DIGITAL BUSINESS · SAMPLE</span>
        <MapPin className="w-4 h-4 text-cyan-400" aria-hidden="true" />
      </div>
      <div className="space-y-2.5 my-auto">
        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
          <span className="text-xs font-medium">Google Business Profile Structure</span>
          <span className="text-[11px] font-mono text-cyan-400">Blueprint</span>
        </div>
        <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
          <span className="text-xs font-medium">Local SEO &amp; NAP Alignment</span>
          <span className="text-[11px] font-mono text-slate-300">Audit</span>
        </div>
      </div>
    </div>
  );
}
