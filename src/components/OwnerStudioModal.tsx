import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Inbox,
  Lock,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CREATION_CATEGORIES } from '../data/defaultSiteData';
import type {
  ContactInquiry,
  CreationCategory,
  CreationProject,
  SiteData,
} from '../types/site';

interface OwnerStudioModalProps {
  isOpen: boolean;
  initialTab?: string;
  siteData: SiteData;
  authToken: string | null;
  onAuthSuccess: (token: string) => void;
  onSaveSiteData: (updated: SiteData) => Promise<void>;
  onClose: () => void;
}

type StudioTab = 'profile' | 'stats' | 'portfolio' | 'reels' | 'pricing' | 'testimonials' | 'skills' | 'inquiries';

function resizeImageToDataUrl(file: File, maxDimension = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function OwnerStudioModal({
  isOpen,
  initialTab = 'profile',
  siteData,
  authToken,
  onAuthSuccess,
  onSaveSiteData,
  onClose,
}: OwnerStudioModalProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('profile');
  const [draft, setDraft] = useState<SiteData>(siteData);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [authMode, setAuthMode] = useState<'loading' | 'unclaimed' | 'login'>('loading');
  const [passcode, setPasscode] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraft(siteData);
      setSaveNotice(null);
      setErrorMsg(null);
      const validTabs: StudioTab[] = [
        'profile',
        'stats',
        'portfolio',
        'reels',
        'pricing',
        'testimonials',
        'skills',
        'inquiries',
      ];
      if (validTabs.includes(initialTab as StudioTab)) {
        setActiveTab(initialTab as StudioTab);
      }
    }
  }, [isOpen, initialTab, siteData]);

  useEffect(() => {
    if (!isOpen || authToken) return;
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => setAuthMode(data.configured ? 'login' : 'unclaimed'))
      .catch(() => setAuthMode('login'));
  }, [isOpen, authToken]);

  useEffect(() => {
    if (!isOpen || !authToken || activeTab !== 'inquiries') return;
    setLoadingInquiries(true);
    fetch('/api/inquiries', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((list) => setInquiries(Array.isArray(list) ? list : []))
      .catch(() => setInquiries([]))
      .finally(() => setLoadingInquiries(false));
  }, [isOpen, authToken, activeTab]);

  if (!isOpen) return null;

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setAuthLoading(true);
    try {
      const endpoint = authMode === 'unclaimed' ? '/api/admin/claim' : '/api/admin/login';
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setErrorMsg(data.error || 'Authentication failed.');
        return;
      }
      setPasscode('');
      onAuthSuccess(data.token);
    } catch {
      setErrorMsg('Could not reach server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg(null);
    setSaveNotice(null);
    try {
      await onSaveSiteData(draft);
      setSaveNotice('Studio changes published.');
      setTimeout(() => setSaveNotice(null), 3000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleProfilePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file, 900);
      setDraft((prev) => ({
        ...prev,
        profile: { ...prev.profile, profilePhotoUrl: dataUrl },
      }));
      setSaveNotice('Photo staged — click "Save Changes" to publish.');
    } catch {
      setErrorMsg('Please select a valid PNG, JPG, or WebP image.');
    }
  };

  const handleProjectImageUpload = async (projectId: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file, 1000);
      setDraft((prev) => ({
        ...prev,
        portfolio: prev.portfolio.map((p) => (p.id === projectId ? { ...p, imageUrl: dataUrl } : p)),
      }));
    } catch {
      setErrorMsg('Please select a valid image file.');
    }
  };

  const addPortfolioProject = () => {
    const newProj: CreationProject = {
      id: `proj-${Date.now()}`,
      title: 'New Creation Title',
      category: 'Websites',
      description: 'Concise summary of the project and its business impact.',
      challenge: 'Project goal and requirements.',
      solution: 'Technical and creative execution.',
      tools: ['React', 'Tailwind CSS'],
      isSampleDemo: false,
      visualPreset: 'web',
    };
    setDraft((prev) => ({ ...prev, portfolio: [newProj, ...prev.portfolio] }));
  };

  const addTestimonial = () => {
    setDraft((prev) => ({
      ...prev,
      testimonials: [
        {
          id: `test-${Date.now()}`,
          isPlaceholder: false,
          clientName: 'Client Name',
          clientRole: 'Role, Organization',
          projectType: 'Service Delivered',
          quote: 'Authentic client review.',
          platform: 'Upwork',
        },
        ...prev.testimonials,
      ],
    }));
  };

  const deleteInquiry = async (id: string) => {
    if (!authToken) return;
    const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      setInquiries((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const tabs: { key: StudioTab; label: string }[] = [
    { key: 'profile', label: 'Profile & Links' },
    { key: 'stats', label: 'Hero Stats' },
    { key: 'portfolio', label: 'Creations' },
    { key: 'reels', label: 'Playground Videos' },
    { key: 'pricing', label: 'Packages' },
    { key: 'testimonials', label: 'Testimonials' },
    { key: 'skills', label: 'Skill Nodes' },
    { key: 'inquiries', label: 'Inquiries' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A0F1F] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2 id="studio-title" className="font-display text-lg font-bold text-slate-950 dark:text-white">
              PREMORA DIGITAL Owner Studio
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage profile photo, creations, playground video URLs, skill nodes, and client inquiries.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close studio"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!authToken ? (
          <form onSubmit={handleAuthSubmit} className="p-8 max-w-md mx-auto my-8 space-y-5">
            <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-cyan-400 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>

            {authMode === 'unclaimed' ? (
              <div className="space-y-1.5">
                <h3 className="font-display text-xl font-bold">Claim Studio Passcode</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  First-time setup: create an owner passcode (6+ characters) to secure your studio editor and inquiry inbox.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <h3 className="font-display text-xl font-bold">Unlock PREMORA DIGITAL Studio</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Enter your owner passcode to update live content.
                </p>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="studio-passcode" className="block text-sm font-medium">
                Passcode
              </label>
              <input
                id="studio-passcode"
                type="password"
                required
                minLength={6}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder={authMode === 'unclaimed' ? 'Create passcode (min 6 chars)' : 'Enter passcode'}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
              />
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 text-xs text-red-500">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              {authLoading ? 'Verifying...' : authMode === 'unclaimed' ? 'Claim Studio Access' : 'Unlock Studio'}
            </button>
          </form>
        ) : (
          <>
            <div className="px-6 pt-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-t-lg border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === tab.key
                      ? 'border-blue-600 text-blue-600 dark:text-cyan-400'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-5">
                    <img
                      src={draft.profile.profilePhotoUrl}
                      alt="Profile preview"
                      className="w-20 h-20 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <div className="space-y-2">
                      <p className="text-sm font-semibold">Prem Kumar Portrait</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Upload your photo (JPG, PNG, WebP) to replace the studio portrait placeholder.
                      </p>
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Photo</span>
                        <input type="file" accept="image/*" onChange={handleProfilePhotoUpload} className="sr-only" />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Studio Name</label>
                      <input
                        type="text"
                        value={draft.profile.studioName}
                        onChange={(e) => setDraft({ ...draft, profile: { ...draft.profile, studioName: e.target.value } })}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Owner Name</label>
                      <input
                        type="text"
                        value={draft.profile.brandName}
                        onChange={(e) => setDraft({ ...draft, profile: { ...draft.profile, brandName: e.target.value } })}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Availability Status</label>
                      <input
                        type="text"
                        value={draft.profile.availabilityStatus}
                        onChange={(e) =>
                          setDraft({ ...draft, profile: { ...draft.profile, availabilityStatus: e.target.value } })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">WhatsApp Number (with country code)</label>
                      <input
                        type="text"
                        value={draft.profile.whatsappNumber}
                        placeholder="+91XXXXXXXXXX"
                        onChange={(e) =>
                          setDraft({ ...draft, profile: { ...draft.profile, whatsappNumber: e.target.value } })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Resume PDF URL (optional)</label>
                    <input
                      type="url"
                      value={draft.profile.resumeUrl}
                      placeholder="https://..."
                      onChange={(e) => setDraft({ ...draft, profile: { ...draft.profile, resumeUrl: e.target.value } })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                    {(['linkedin', 'github', 'upwork', 'fiverr', 'freelancer'] as const).map((key) => (
                      <div key={key}>
                        <label className="block text-xs text-slate-500 mb-1 capitalize">{key} URL</label>
                        <input
                          type="url"
                          placeholder={`https://${key}.com/...`}
                          value={draft.profile.socialLinks[key]}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              profile: {
                                ...draft.profile,
                                socialLinks: { ...draft.profile.socialLinks, [key]: e.target.value },
                              },
                            })
                          }
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'stats' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {draft.stats.map((stat, idx) => (
                    <div key={stat.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                      <input
                        type="text"
                        value={stat.value}
                        onChange={(e) => {
                          const next = [...draft.stats];
                          next[idx] = { ...stat, value: e.target.value };
                          setDraft({ ...draft, stats: next });
                        }}
                        className="w-full px-3 py-2 text-sm font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                      />
                      <input
                        type="text"
                        value={stat.label}
                        onChange={(e) => {
                          const next = [...draft.stats];
                          next[idx] = { ...stat, label: e.target.value };
                          setDraft({ ...draft, stats: next });
                        }}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'portfolio' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-500">Add, edit, or delete Selected Creations items.</p>
                    <button
                      type="button"
                      onClick={addPortfolioProject}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Creation</span>
                    </button>
                  </div>

                  {draft.portfolio.map((proj, idx) => (
                    <div key={proj.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <input
                          type="text"
                          value={proj.title}
                          onChange={(e) => {
                            const next = [...draft.portfolio];
                            next[idx] = { ...proj, title: e.target.value };
                            setDraft({ ...draft, portfolio: next });
                          }}
                          className="flex-1 px-3 py-1.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({ ...draft, portfolio: draft.portfolio.filter((p) => p.id !== proj.id) })
                          }
                          aria-label="Delete project"
                          className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <select
                          value={proj.category}
                          onChange={(e) => {
                            const next = [...draft.portfolio];
                            next[idx] = { ...proj, category: e.target.value as CreationCategory };
                            setDraft({ ...draft, portfolio: next });
                          }}
                          className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                        >
                          {CREATION_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>

                        <input
                          type="text"
                          value={proj.tools.join(', ')}
                          placeholder="Tools separated by comma"
                          onChange={(e) => {
                            const next = [...draft.portfolio];
                            next[idx] = {
                              ...proj,
                              tools: e.target.value
                                .split(',')
                                .map((t) => t.trim())
                                .filter(Boolean),
                            };
                            setDraft({ ...draft, portfolio: next });
                          }}
                          className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="url"
                          value={proj.liveUrl || ''}
                          placeholder="Live project URL (optional)"
                          onChange={(e) => {
                            const next = [...draft.portfolio];
                            next[idx] = { ...proj, liveUrl: e.target.value };
                            setDraft({ ...draft, portfolio: next });
                          }}
                          className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                        />
                        <input
                          type="url"
                          value={proj.videoUrl || ''}
                          placeholder="Direct MP4/WebM video URL (optional)"
                          onChange={(e) => {
                            const next = [...draft.portfolio];
                            next[idx] = { ...proj, videoUrl: e.target.value };
                            setDraft({ ...draft, portfolio: next });
                          }}
                          className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={proj.description}
                        onChange={(e) => {
                          const next = [...draft.portfolio];
                          next[idx] = { ...proj, description: e.target.value };
                          setDraft({ ...draft, portfolio: next });
                        }}
                        className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="inline-flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={proj.isSampleDemo}
                            onChange={(e) => {
                              const next = [...draft.portfolio];
                              next[idx] = { ...proj, isSampleDemo: e.target.checked };
                              setDraft({ ...draft, portfolio: next });
                            }}
                          />
                          <span>Label as Sample Demo</span>
                        </label>

                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{proj.imageUrl ? 'Replace Image' : 'Upload Image'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleProjectImageUpload(proj.id, e)}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'reels' && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-500">
                    Paste direct MP4/WebM video URLs to replace the procedural motion streams in The Playground &rarr; AI Video Showcase.
                  </p>
                  {draft.videoReels.map((reel, idx) => (
                    <div key={reel.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                      <input
                        type="text"
                        value={reel.title}
                        onChange={(e) => {
                          const next = [...draft.videoReels];
                          next[idx] = { ...reel, title: e.target.value };
                          setDraft({ ...draft, videoReels: next });
                        }}
                        className="w-full px-3 py-1.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                      />
                      <input
                        type="url"
                        value={reel.videoUrl || ''}
                        placeholder="https://... (MP4 or WebM URL — leave blank for live procedural stream)"
                        onChange={(e) => {
                          const next = [...draft.videoReels];
                          next[idx] = { ...reel, videoUrl: e.target.value };
                          setDraft({ ...draft, videoReels: next });
                        }}
                        className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'pricing' && (
                <div className="space-y-4">
                  {draft.pricing.map((pkg, idx) => (
                    <div key={pkg.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                      <span className="font-display font-bold text-base">
                        {pkg.tier} — {pkg.subtitle}
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={pkg.price}
                          onChange={(e) => {
                            const next = [...draft.pricing];
                            next[idx] = { ...pkg, price: e.target.value };
                            setDraft({ ...draft, pricing: next });
                          }}
                          className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                        />
                        <input
                          type="text"
                          value={pkg.deliveryTime}
                          onChange={(e) => {
                            const next = [...draft.pricing];
                            next[idx] = { ...pkg, deliveryTime: e.target.value };
                            setDraft({ ...draft, pricing: next });
                          }}
                          className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                        />
                      </div>
                      <textarea
                        rows={3}
                        value={pkg.features.join('\n')}
                        onChange={(e) => {
                          const next = [...draft.pricing];
                          next[idx] = {
                            ...pkg,
                            features: e.target.value.split('\n').filter((line) => line.trim() !== ''),
                          };
                          setDraft({ ...draft, pricing: next });
                        }}
                        className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'testimonials' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-500">Replace placeholders only with genuine client feedback.</p>
                    <button
                      type="button"
                      onClick={addTestimonial}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Testimonial</span>
                    </button>
                  </div>
                  {draft.testimonials.map((t, idx) => (
                    <div key={t.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <input
                          type="text"
                          value={t.clientName}
                          onChange={(e) => {
                            const next = [...draft.testimonials];
                            next[idx] = { ...t, clientName: e.target.value };
                            setDraft({ ...draft, testimonials: next });
                          }}
                          className="flex-1 px-3 py-1.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({ ...draft, testimonials: draft.testimonials.filter((x) => x.id !== t.id) })
                          }
                          className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={t.quote}
                        onChange={(e) => {
                          const next = [...draft.testimonials];
                          next[idx] = { ...t, quote: e.target.value };
                          setDraft({ ...draft, testimonials: next });
                        }}
                        className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                      />
                      <label className="inline-flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={t.isPlaceholder}
                          onChange={(e) => {
                            const next = [...draft.testimonials];
                            next[idx] = { ...t, isPlaceholder: e.target.checked };
                            setDraft({ ...draft, testimonials: next });
                          }}
                        />
                        <span>Mark as Editable Placeholder</span>
                      </label>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'skills' && (
                <div className="space-y-3">
                  {draft.skills.map((skill, idx) => (
                    <div
                      key={skill.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold">{skill.name}</span>
                        <input
                          type="text"
                          value={skill.levelLabel}
                          onChange={(e) => {
                            const next = [...draft.skills];
                            next[idx] = { ...skill, levelLabel: e.target.value };
                            setDraft({ ...draft, skills: next });
                          }}
                          className="px-3 py-1 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                        />
                      </div>
                      <input
                        type="text"
                        value={skill.summary}
                        onChange={(e) => {
                          const next = [...draft.skills];
                          next[idx] = { ...skill, summary: e.target.value };
                          setDraft({ ...draft, skills: next });
                        }}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#050811]"
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'inquiries' && (
                <div className="space-y-4">
                  {loadingInquiries ? (
                    <p className="text-sm text-slate-500">Loading inquiries...</p>
                  ) : inquiries.length === 0 ? (
                    <div className="py-12 text-center border border-dashed border-slate-300 dark:border-slate-700 rounded-xl space-y-2">
                      <Inbox className="w-8 h-8 text-slate-400 mx-auto" />
                      <p className="text-sm font-medium text-slate-500">No inquiries submitted yet.</p>
                    </div>
                  ) : (
                    inquiries.map((inq) => (
                      <div key={inq.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-sm">
                              {inq.fullName} · <span className="text-blue-500">{inq.email}</span>
                            </p>
                            <p className="text-xs text-slate-500">
                              {inq.id} · {inq.serviceRequired} · Budget: {inq.projectBudget} · Timeline: {inq.projectTimeline}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteInquiry(inq.id)}
                            aria-label="Delete inquiry"
                            className="p-1.5 text-slate-400 hover:text-red-500 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{inq.projectDetails}</p>
                        <p className="text-[11px] font-mono text-slate-400">
                          {new Date(inq.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {activeTab !== 'inquiries' && (
              <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 bg-slate-50 dark:bg-[#050811]">
                <div className="text-xs">
                  {errorMsg && <span className="text-red-500">{errorMsg}</span>}
                  {saveNotice && (
                    <span className="inline-flex items-center gap-1.5 text-emerald-500 font-medium">
                      <Check className="w-4 h-4" />
                      {saveNotice}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-medium rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSave}
                    className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
