import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquareQuote,
  Send,
} from 'lucide-react';
import { ALL_SERVICES, SERVICE_DISCIPLINES } from '../data/defaultSiteData';
import type { SiteData } from '../types/site';
import { MagneticButton, RevealBlock } from '../components/MotionPrimitives';

const GOOGLE_MAPS_DIRECTIONS_URL =
  'https://www.google.com/maps/dir/?api=1&destination=Phusro%2C+Bokaro%2C+Jharkhand%2C+India';

interface ContactPageProps {
  siteData: SiteData;
  preselectedService: string;
  onOpenStudio: (tab?: string) => void;
}

const BUDGET_OPTIONS = [
  'Under $100 (Small Task)',
  '$100 – $300',
  '$300 – $750',
  '$750 – $1,500',
  '$1,500+ / Custom Scope',
  'Discuss Scope First',
];

const TIMELINE_OPTIONS = [
  'Urgent (2–3 Days)',
  '1 Week',
  '2–3 Weeks',
  '1 Month+',
  'Flexible',
];

export function ContactPage({ siteData, preselectedService, onOpenStudio }: ContactPageProps) {
  const { profile, pricing, testimonials } = siteData;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [serviceRequired, setServiceRequired] = useState(
    preselectedService || `${ALL_SERVICES[0].disciplineName} — ${ALL_SERVICES[0].title}`
  );
  const [projectBudget, setProjectBudget] = useState('Discuss Scope First');
  const [projectTimeline, setProjectTimeline] = useState('1 Week');
  const [projectDetails, setProjectDetails] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitResult, setSubmitResult] = useState<{
    inquiryId: string;
    message: string;
    emailDispatched: boolean;
  } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (preselectedService) {
      setServiceRequired(preselectedService);
    }
  }, [preselectedService]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitResult(null);

    if (fullName.trim().length < 2) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (projectDetails.trim().length < 10) {
      setErrorMessage('Please share project details (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          serviceRequired,
          projectBudget,
          projectTimeline,
          projectDetails: projectDetails.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error || 'Submission failed. Please check your entries.');
        return;
      }

      setSubmitResult({
        inquiryId: data.inquiryId,
        message: data.message,
        emailDispatched: Boolean(data.emailDispatched),
      });
      setFullName('');
      setEmail('');
      setProjectDetails('');
    } catch {
      setErrorMessage(`Network error reaching the server. Please email ${profile.email} directly.`);
    } finally {
      setSubmitting(false);
    }
  };

  const cleanWhatsappDigits = profile.whatsappNumber.replace(/[^\d]/g, '');
  const whatsappUrl = cleanWhatsappDigits
    ? `https://wa.me/${cleanWhatsappDigits}?text=${encodeURIComponent(
        `Hi Prem, I visited PREMORA DIGITAL and would like to discuss: ${serviceRequired}`
      )}`
    : null;

  const platformLinks = [
    { key: 'linkedin', label: 'LinkedIn', url: profile.socialLinks.linkedin },
    { key: 'github', label: 'GitHub', url: profile.socialLinks.github },
    { key: 'upwork', label: 'Upwork', url: profile.socialLinks.upwork },
    { key: 'fiverr', label: 'Fiverr', url: profile.socialLinks.fiverr },
    { key: 'freelancer', label: 'Freelancer', url: profile.socialLinks.freelancer },
  ];

  return (
    <div className="min-h-screen pt-10 pb-24 space-y-24">
      {/* Main Inquiry Portal */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="max-w-3xl space-y-4 mb-12">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">
            Client Experience · Direct Portal
          </p>
          <h1
            className="font-display font-extrabold tracking-tight text-slate-950 dark:text-white headline-balance leading-[1.04]"
            style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)' }}
          >
            LET&apos;S CREATE SOMETHING REMARKABLE.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Share your project goals, timeline, and budget range below. Inquiries are saved directly to the PREMORA DIGITAL studio server.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left: Direct Email, WhatsApp & Editable Socials */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                <Mail className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                <span>DIRECT EMAIL</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`mailto:${profile.email}`}
                  className="font-display text-base sm:text-lg font-bold text-slate-950 dark:text-white hover:text-blue-600 dark:hover:text-cyan-400 break-all"
                >
                  {profile.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                  <MessageCircle className="w-4 h-4 text-emerald-500" />
                  <span>WHATSAPP DIRECT</span>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenStudio('profile')}
                  className="text-xs text-blue-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
              </div>

              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp ({profile.whatsappNumber})</span>
                </a>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    WhatsApp number is currently unset. Add your phone number in Owner Studio.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenStudio('profile')}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 shrink-0"
                  >
                    Configure
                  </button>
                </div>
              )}
            </div>

            {/* Business Location Card */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <a
                  href={GOOGLE_MAPS_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open location on Google Maps"
                  className="inline-flex items-center gap-2 text-xs font-mono text-slate-500 hover:text-blue-600 dark:hover:text-cyan-400 transition-colors"
                >
                  <MapPin className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                  <span>STUDIO LOCATION</span>
                </a>
                <a
                  href={GOOGLE_MAPS_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Directions to Phusro, Bokaro, Jharkhand, India"
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-cyan-400 hover:border-blue-500 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="space-y-1">
                <p className="font-display text-base sm:text-lg font-bold text-slate-950 dark:text-white">
                  Based in Phusro, Jharkhand, India.
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Phusro, Bokaro, Jharkhand, India · Serving clients across India &amp; worldwide
                </p>
              </div>
              <a
                href={GOOGLE_MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold tracking-wider uppercase rounded-lg border border-blue-600/40 dark:border-cyan-400/40 text-blue-700 dark:text-cyan-300 hover:bg-blue-600 hover:text-white dark:hover:bg-cyan-400 dark:hover:text-slate-950 transition-colors"
              >
                <MapPin className="w-4 h-4" />
                <span>VIEW OUR LOCATION</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-500">FREELANCE &amp; SOCIAL PROFILES</span>
                <button
                  type="button"
                  onClick={() => onOpenStudio('profile')}
                  className="text-xs text-blue-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit Links</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {platformLinks.map((p) =>
                  p.url ? (
                    <a
                      key={p.key}
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium hover:border-blue-500"
                    >
                      <span>{p.label}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    </a>
                  ) : (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => onOpenStudio('profile')}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 hover:border-blue-500 text-left"
                    >
                      <span>{p.label}</span>
                      <span>Add</span>
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Right: Inquiry Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="prv-name" className="block text-sm font-medium">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="prv-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="prv-email" className="block text-sm font-medium">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="prv-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prv-service" className="block text-sm font-medium">
                  Service Selection <span className="text-red-500">*</span>
                </label>
                <select
                  id="prv-service"
                  value={serviceRequired}
                  onChange={(e) => setServiceRequired(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                >
                  {preselectedService &&
                    !ALL_SERVICES.some((s) => `${s.disciplineName} — ${s.title}` === preselectedService) && (
                      <option value={preselectedService}>{preselectedService}</option>
                    )}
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="prv-budget" className="block text-sm font-medium">
                    Budget Range
                  </label>
                  <select
                    id="prv-budget"
                    value={projectBudget}
                    onChange={(e) => setProjectBudget(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                  >
                    {BUDGET_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="prv-timeline" className="block text-sm font-medium">
                    Project Timeline
                  </label>
                  <select
                    id="prv-timeline"
                    value={projectTimeline}
                    onChange={(e) => setProjectTimeline(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                  >
                    {TIMELINE_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prv-details" className="block text-sm font-medium">
                  Project Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="prv-details"
                  required
                  rows={5}
                  value={projectDetails}
                  onChange={(e) => setProjectDetails(e.target.value)}
                  placeholder="Describe your vision, goals, reference links, and expected deliverables..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-4 rounded-xl border border-red-300 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 text-sm text-red-800 dark:text-red-200"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {submitResult && (
                <div
                  role="status"
                  className="p-4 rounded-xl border border-emerald-300 dark:border-emerald-900/70 bg-emerald-50 dark:bg-emerald-950/30 text-sm text-emerald-900 dark:text-emerald-200 space-y-2"
                >
                  <div className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Brief Recorded ({submitResult.inquiryId})</span>
                  </div>
                  <p className="text-xs sm:text-sm">{submitResult.message}</p>
                  {!submitResult.emailDispatched && (
                    <a
                      href={`mailto:${profile.email}?subject=${encodeURIComponent(
                        `PREMORA DIGITAL Inquiry ${submitResult.inquiryId}: ${serviceRequired}`
                      )}`}
                      className="inline-block text-xs font-semibold underline"
                    >
                      Send an immediate copy via your email app to {profile.email}
                    </a>
                  )}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <MagneticButton
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-7 py-3 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Submitting...' : 'Submit Project Brief'}</span>
                </MagneticButton>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Editable Engagement Tiers & Honest Placeholder Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 border-t border-slate-200 dark:border-slate-800/80 space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-blue-600 dark:text-cyan-400">
              Engagement Tiers (Editable)
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white mt-1">
              Flexible Scope Packages
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenStudio('pricing')}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500"
          >
            Edit Packages in Studio
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pricing.map((pkg) => (
            <div
              key={pkg.id}
              className={`p-6 rounded-2xl border flex flex-col justify-between space-y-5 ${
                pkg.highlighted
                  ? 'border-blue-600 bg-slate-950 text-white dark:bg-[#0D162C]'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-xl font-bold">{pkg.tier}</h3>
                  <span className="text-xs font-mono text-blue-400">{pkg.deliveryTime}</span>
                </div>
                <p className="text-xs text-slate-400">{pkg.subtitle}</p>
                <div className="font-display text-2xl font-bold tabular-nums">{pkg.price}</div>
                <p className="text-sm text-slate-400 leading-relaxed">{pkg.description}</p>
                <ul className="space-y-1.5 pt-2">
                  {pkg.features.map((f) => (
                    <li key={f} className="text-xs flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-blue-500 mt-0.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => setServiceRequired(`${pkg.tier} Package (${pkg.subtitle})`)}
                className="w-full py-2.5 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
              >
                Select {pkg.tier} Tier
              </button>
            </div>
          ))}
        </div>

        {/* Honest Editable Testimonials */}
        <div className="pt-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                Client Feedback (Editable Placeholders)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No fabricated reviews, logos, or ratings. Add genuine client feedback in Studio.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenStudio('testimonials')}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500"
            >
              Manage Testimonials
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono text-blue-600 dark:text-cyan-400">
                    <span>{t.isPlaceholder ? 'EDITABLE PLACEHOLDER' : t.platform}</span>
                    <MessageSquareQuote className="w-4 h-4 text-slate-400" />
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <footer className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="font-display text-sm font-bold text-slate-950 dark:text-white">
                    {t.clientName}
                  </div>
                  <div className="text-xs text-slate-500">{t.clientRole} · {t.projectType}</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
