import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MessageCircle,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { ALL_SERVICES, SERVICE_DISCIPLINES } from '../data/defaultSiteData';
import type { SiteProfile } from '../types/site';

interface PremoraAIChatProps {
  profile: SiteProfile;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onStartInquiry: (serviceLabel: string) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

const WELCOME_MESSAGE = `Hey there! 👋 Welcome to Premora Digital.

I'm Premora AI, your digital project assistant.

Looking for a website, AI video, graphic design, digital marketing, business solutions, or something completely different?

Tell me what you need. I'm here to help!`;

const SUGGESTED_QUESTIONS = [
  'What services does Premora Digital offer?',
  'I need a website & branding for my business',
  'How do pricing and timelines work?',
  'Premora Digital के बारे में हिंदी में बताएं',
];

function createWelcomeHistory(): ChatMessage[] {
  return [
    {
      id: 'welcome-msg',
      role: 'assistant',
      text: WELCOME_MESSAGE,
    },
  ];
}

export function PremoraAIChat({
  profile,
  isOpen,
  onOpenChange,
  onStartInquiry,
}: PremoraAIChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(createWelcomeHistory);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);

  // Quick lead-capture mini form state inside chat
  const [leadFormOpen, setLeadFormOpen] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadService, setLeadService] = useState(
    `${ALL_SERVICES[0].disciplineName} — ${ALL_SERVICES[0].title}`
  );
  const [leadNote, setLeadNote] = useState('');
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);
  const [leadSuccessId, setLeadSuccessId] = useState<string | null>(null);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/ai/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.configured === 'boolean') {
          setAiConfigured(data.configured);
        }
      })
      .catch(() => {});

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen, leadFormOpen, leadSuccessId]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);

    // Exclude welcome greeting and error notices when building API context
    const apiMessages = nextHistory
      .filter((m) => m.id !== 'welcome-msg' && !m.isError)
      .slice(-20)
      .map((m) => ({ role: m.role, text: m.text }));

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data?.configured === false) {
          setAiConfigured(false);
        }
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            isError: true,
            text:
              data?.error ||
              `PREMORA AI could not complete that request. You can still reach Prem Kumar directly at ${profile.email}.`,
          },
        ]);
        return;
      }

      setAiConfigured(true);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          text: String(data.reply || ''),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          isError: true,
          text: `Network error contacting PREMORA AI. Please email ${profile.email} or use the Quick Project Brief below.`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    setMessages(createWelcomeHistory());
    setLeadFormOpen(false);
    setLeadSuccessId(null);
    setLeadError(null);
  };

  const handleLeadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLeadError(null);
    setLeadSuccessId(null);

    if (leadName.trim().length < 2) {
      setLeadError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(leadEmail.trim())) {
      setLeadError('Please enter a valid email.');
      return;
    }
    if (leadNote.trim().length < 10) {
      setLeadError('Please share at least 10 characters about your project.');
      return;
    }

    setLeadSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: leadName.trim(),
          email: leadEmail.trim(),
          serviceRequired: leadService,
          projectBudget: 'Discuss Scope First',
          projectTimeline: 'Flexible',
          projectDetails: leadNote.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setLeadError(data.error || 'Could not submit brief.');
        return;
      }
      setLeadSuccessId(data.inquiryId);
      setLeadName('');
      setLeadEmail('');
      setLeadNote('');
    } catch {
      setLeadError(`Network error. Please email ${profile.email} directly.`);
    } finally {
      setLeadSubmitting(false);
    }
  };

  const cleanWhatsappDigits = profile.whatsappNumber.replace(/[^\d]/g, '');
  const whatsappUrl = cleanWhatsappDigits
    ? `https://wa.me/${cleanWhatsappDigits}?text=${encodeURIComponent(
        'Hi Prem, I visited Premora Digital and spoke with PREMORA AI about a project.'
      )}`
    : null;

  const hasUserMessages = messages.some((m) => m.role === 'user');

  return (
    <>
      {/* Floating Bottom-Right AI Launcher */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={() => onOpenChange(true)}
            aria-label="Open PREMORA AI project assistant"
            className="fixed bottom-5 right-5 z-40 group inline-flex items-center gap-3 pl-3 pr-4 py-2.5 rounded-full bg-slate-950 dark:bg-[#0B1226] text-white border border-blue-500/40 dark:border-cyan-400/40 shadow-[0_12px_36px_rgba(37,99,235,0.28)] hover:border-cyan-400 hover:-translate-y-0.5 transition-all"
          >
            <span className="relative w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center shrink-0">
              <motion.span
                aria-hidden="true"
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border border-dashed border-cyan-300/70"
              />
              <Sparkles className="w-4 h-4 text-white" />
            </span>
            <span className="text-left leading-tight">
              <span className="block font-display text-xs font-extrabold tracking-wider">
                PREMORA AI
              </span>
              <span className="block text-[10px] font-mono text-cyan-300">
                Project Assistant
              </span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* AI Assistant Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label="PREMORA AI — Your Digital Project Assistant"
            className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[410px] h-[min(620px,calc(100vh-2.5rem))] flex flex-col rounded-2xl border border-slate-200 dark:border-white/15 bg-white/95 dark:bg-[#070B17]/95 backdrop-blur-xl shadow-[0_24px_70px_rgba(2,6,23,0.45)] overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 border-b border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-[#0B1226]/90 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center shrink-0">
                  <motion.span
                    aria-hidden="true"
                    animate={{ rotate: 360 }}
                    transition={{ duration: isLoading ? 2.5 : 12, repeat: Infinity, ease: 'linear' }}
                    className="absolute -inset-0.5 rounded-xl border border-dashed border-cyan-400/60"
                  />
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-sm font-extrabold tracking-wide text-slate-950 dark:text-white truncate">
                    PREMORA AI
                  </h2>
                  <p className="text-[11px] font-mono text-blue-600 dark:text-cyan-400 truncate">
                    Your Digital Project Assistant
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleReset}
                  title="New conversation"
                  aria-label="Reset conversation"
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close PREMORA AI chat"
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Honest API Configuration Notice if server secret missing */}
            {aiConfigured === false && (
              <div className="px-4 py-2.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/60 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2 shrink-0">
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                <span>
                  Live AI replies require <code className="font-mono font-semibold">GEMINI_API_KEY</code> in Settings &gt; Secrets. Quick Project Brief &amp; email links below work anytime.
                </span>
              </div>
            )}

            {/* Chat Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[86%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white rounded-br-sm'
                        : msg.isError
                          ? 'bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-800 dark:text-red-200 rounded-bl-sm'
                          : 'bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-slate-200 rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {/* Suggested Starter Questions */}
              {!hasUserMessages && !isLoading && (
                <div className="pt-1 space-y-2">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Suggested Questions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q)}
                        className="text-left text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-slate-200 hover:border-blue-500 dark:hover:border-cyan-400 transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Typing Indicator */}
              {isLoading && (
                <div className="flex justify-start" aria-live="polite" aria-label="PREMORA AI is typing">
                  <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 flex items-center gap-1.5">
                    {[0, 1, 2].map((idx) => (
                      <motion.span
                        key={idx}
                        animate={{ y: [0, -4, 0], opacity: [0.45, 1, 0.45] }}
                        transition={{
                          duration: 0.8,
                          repeat: Infinity,
                          delay: idx * 0.15,
                          ease: 'easeInOut',
                        }}
                        className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-cyan-400"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Inline Quick Project Brief Form */}
              {leadFormOpen && (
                <form
                  onSubmit={handleLeadSubmit}
                  className="p-3.5 rounded-xl border border-blue-600/30 dark:border-cyan-400/30 bg-blue-50/50 dark:bg-[#0D162C] space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-blue-700 dark:text-cyan-300 font-semibold">
                      Discuss Your Project With Prem Kumar
                    </span>
                    <button
                      type="button"
                      onClick={() => setLeadFormOpen(false)}
                      className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    >
                      Hide
                    </button>
                  </div>

                  {leadSuccessId ? (
                    <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-xs text-emerald-800 dark:text-emerald-200 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        Brief recorded ({leadSuccessId}). Prem Kumar will review and reply via {profile.email}.
                      </span>
                    </div>
                  ) : (
                    <>
                      <input
                        type="text"
                        required
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#050811]"
                      />
                      <input
                        type="email"
                        required
                        value={leadEmail}
                        onChange={(e) => setLeadEmail(e.target.value)}
                        placeholder="Your email address"
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#050811]"
                      />
                      <select
                        value={leadService}
                        onChange={(e) => setLeadService(e.target.value)}
                        aria-label="Select service"
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#050811]"
                      >
                        {SERVICE_DISCIPLINES.map((disc) => (
                          <optgroup key={disc.key} label={`${disc.code}. ${disc.name}`}>
                            {ALL_SERVICES.filter((s) => s.disciplineKey === disc.key).map((s) => {
                              const label = `${s.disciplineName} — ${s.title}`;
                              return (
                                <option key={s.id} value={label}>
                                  {s.title}
                                </option>
                              );
                            })}
                          </optgroup>
                        ))}
                      </select>
                      <textarea
                        rows={2}
                        required
                        value={leadNote}
                        onChange={(e) => setLeadNote(e.target.value)}
                        placeholder="Briefly describe your goals or requirements..."
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#050811]"
                      />
                      {leadError && <p className="text-[11px] text-red-500">{leadError}</p>}
                      <button
                        type="submit"
                        disabled={leadSubmitting}
                        className="w-full py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-60"
                      >
                        {leadSubmitting ? 'Sending Brief...' : 'Send Brief to Prem Kumar'}
                      </button>
                    </>
                  )}
                </form>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Lead Generation Quick Actions Bar */}
            <div className="px-4 py-2 border-t border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-[#090F20] flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setLeadFormOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md bg-blue-600/10 text-blue-700 dark:text-cyan-300 border border-blue-600/25 dark:border-cyan-400/25 hover:bg-blue-600 hover:text-white transition-colors"
              >
                <MessageSquarePlus className="w-3 h-3" />
                <span>Quick Brief</span>
              </button>

              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:border-blue-500 transition-colors"
              >
                <Mail className="w-3 h-3" />
                <span>Email</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  onStartInquiry(leadService);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:border-blue-500 transition-colors"
              >
                <span>Contact Form</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white transition-colors"
                >
                  <MessageCircle className="w-3 h-3" />
                  <span>WhatsApp</span>
                </a>
              )}
            </div>

            {/* Text Input Form */}
            <form
              onSubmit={handleSubmit}
              className="p-3 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#070B17] flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about services, pricing, or write in Hindi..."
                maxLength={2000}
                className="flex-1 px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1226] text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-600 dark:focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                aria-label="Send message"
                className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white flex items-center justify-center transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
