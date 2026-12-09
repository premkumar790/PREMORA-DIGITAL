import { useState } from 'react';
import { motion } from 'motion/react';
import type { SkillNode } from '../types/site';

interface SkillsConstellationProps {
  skills: SkillNode[];
  onEditSkills?: () => void;
}

const CLUSTER_COLORS: Record<SkillNode['cluster'], string> = {
  'AI & Creative': 'text-cyan-400 border-cyan-500/40 bg-cyan-500/10',
  'Web Engineering': 'text-blue-400 border-blue-500/40 bg-blue-500/10',
  'Data & BI': 'text-violet-400 border-violet-500/40 bg-violet-500/10',
  'Business & Media': 'text-indigo-300 border-indigo-500/40 bg-indigo-500/10',
};

export function SkillsConstellation({ skills, onEditSkills }: SkillsConstellationProps) {
  const [activeSkillId, setActiveSkillId] = useState<string>(skills[0]?.id ?? '');
  const activeSkill = skills.find((s) => s.id === activeSkillId) ?? skills[0];

  return (
    <section className="py-20 lg:py-28 border-b border-slate-200 dark:border-slate-800/80 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">
              Interactive Capability Matrix
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 dark:text-white headline-balance leading-[1.06]">
              ONE CREATIVE MIND. MULTIPLE DIGITAL SKILLS.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
              Select or hover any capability node to inspect connected tools and honest working proficiency — without exaggerated metrics.
            </p>
          </div>
          {onEditSkills && (
            <button
              type="button"
              onClick={onEditSkills}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500 whitespace-nowrap shrink-0"
            >
              Update Skills in Studio
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Interactive Visual Network Nodes */}
          <div className="lg:col-span-7 relative p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-white overflow-hidden">
            {/* Subtle SVG connecting constellation web */}
            <svg
              className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
              viewBox="0 0 600 400"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <line x1="300" y1="200" x2="90" y2="70" stroke="#3B82F6" strokeWidth="1" />
              <line x1="300" y1="200" x2="510" y2="80" stroke="#06B6D4" strokeWidth="1" />
              <line x1="300" y1="200" x2="110" y2="320" stroke="#7C3AED" strokeWidth="1" />
              <line x1="300" y1="200" x2="500" y2="320" stroke="#3B82F6" strokeWidth="1" />
              <circle cx="300" cy="200" r="95" fill="none" stroke="rgba(59,130,246,0.25)" strokeDasharray="4 6" />
              <circle cx="300" cy="200" r="165" fill="none" stroke="rgba(124,58,237,0.2)" strokeDasharray="3 6" />
            </svg>

            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {skills.map((skill, idx) => {
                const isSelected = activeSkill?.id === skill.id;
                const clusterStyle = CLUSTER_COLORS[skill.cluster];
                return (
                  <motion.button
                    key={skill.id}
                    type="button"
                    onMouseEnter={() => setActiveSkillId(skill.id)}
                    onClick={() => setActiveSkillId(skill.id)}
                    initial={{ opacity: 0, scale: 0.96 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.25, delay: idx * 0.02 }}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-cyan-400 bg-blue-600/25 shadow-[0_0_24px_rgba(37,99,235,0.3)] -translate-y-0.5'
                        : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                    }`}
                  >
                    <span className={`inline-block text-[10px] font-mono px-1.5 py-0.5 rounded border ${clusterStyle}`}>
                      {skill.cluster}
                    </span>
                    <div className="font-display text-base font-bold text-white mt-2">
                      {skill.name}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{skill.levelLabel}</div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Live Node Inspector Tooltip Card */}
          <div className="lg:col-span-5">
            {activeSkill && (
              <div className="p-7 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] space-y-6">
                <div className="space-y-2">
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-blue-600 dark:text-cyan-400">
                    {activeSkill.cluster} · {activeSkill.levelLabel}
                  </p>
                  <h3 className="font-display text-3xl font-extrabold text-slate-950 dark:text-white">
                    {activeSkill.name}
                  </h3>
                </div>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeSkill.summary}
                </p>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                    Connected Workflows &amp; Tools
                  </p>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {activeSkill.tools.join(' · ')}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
