import { ArrowLeft, Compass } from 'lucide-react';

interface NotFoundPageProps {
  onGoHome: () => void;
  onExploreServices: () => void;
}

export function NotFoundPage({ onGoHome, onExploreServices }: NotFoundPageProps) {
  return (
    <main className="min-h-[75vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-24 architectural-grid">
      <div className="max-w-xl w-full text-center space-y-6 p-8 sm:p-12 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]">
        <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
          <Compass className="w-6 h-6" aria-hidden="true" />
        </div>

        <p className="font-mono text-xs uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
          Error 404 · Page Not Found
        </p>

        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white headline-balance">
          This Page Does Not Exist
        </h1>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          The URL you followed may have moved or been mistyped. Return to the main portfolio or jump straight to my services directory.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={onExploreServices}
            className="px-5 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Explore Services
          </button>
        </div>
      </div>
    </main>
  );
}
