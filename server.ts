import express, { Request, Response, NextFunction } from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer, type ViteDevServer } from 'vite';
import { ALL_SERVICES, DEFAULT_SITE_DATA, SERVICE_DISCIPLINES } from './src/data/defaultSiteData';
import type { SiteData, ContactInquiry } from './src/types/site';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Resolve fixed data directory safely
const DATA_DIR = process.env.DATA_DIR || path.resolve(process.cwd(), 'data');
const SITE_DATA_FILE = path.join(DATA_DIR, 'site-data.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const ADMIN_AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');

// Ephemeral in-memory fallback for signing session tokens if SESSION_SECRET is unset
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');
function getSessionSecret(): string {
  return process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : EPHEMERAL_SECRET;
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readSiteData(): SiteData {
  ensureDataDir();
  if (!fs.existsSync(SITE_DATA_FILE)) {
    fs.writeFileSync(SITE_DATA_FILE, JSON.stringify(DEFAULT_SITE_DATA, null, 2), 'utf-8');
    return DEFAULT_SITE_DATA;
  }
  try {
    const raw = fs.readFileSync(SITE_DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<SiteData>;
    // Ensure seamless migration if older v1 or PREMVERSE site-data.json existed
    const migratedProfile = { ...DEFAULT_SITE_DATA.profile, ...(parsed.profile ?? {}) };
    if (!parsed.profile?.studioName || parsed.profile.studioName.toUpperCase() === 'PREMVERSE') {
      migratedProfile.studioName = DEFAULT_SITE_DATA.profile.studioName;
    }
    if (
      !parsed.profile?.tagline ||
      parsed.profile.tagline === 'Ideas. Creativity. Technology. Without Limits.'
    ) {
      migratedProfile.tagline = DEFAULT_SITE_DATA.profile.tagline;
    }
    if (!parsed.profile?.email || parsed.profile.email === 'prembermobokaro@gmail.com') {
      migratedProfile.email = DEFAULT_SITE_DATA.profile.email;
    }
    if (!parsed.profile?.location || parsed.profile.location === 'India') {
      migratedProfile.location = DEFAULT_SITE_DATA.profile.location;
    }
    if (!parsed.profile?.studioName) {
      migratedProfile.heroHeadline = DEFAULT_SITE_DATA.profile.heroHeadline;
      migratedProfile.heroSubheading = DEFAULT_SITE_DATA.profile.heroSubheading;
      migratedProfile.aboutHeading = DEFAULT_SITE_DATA.profile.aboutHeading;
      migratedProfile.aboutIntro = DEFAULT_SITE_DATA.profile.aboutIntro;
      migratedProfile.heroBackdropUrl = DEFAULT_SITE_DATA.profile.heroBackdropUrl;
    }
    const migratedReels = Array.isArray(parsed.videoReels)
      ? parsed.videoReels.map((reel) =>
          reel.id === 'reel-kinetic' && reel.title.includes('PREMVERSE')
            ? { ...reel, title: reel.title.replace(/PREMVERSE/g, 'PREMORA DIGITAL') }
            : reel
        )
      : DEFAULT_SITE_DATA.videoReels;
    return {
      profile: migratedProfile,
      stats: Array.isArray(parsed.stats) ? parsed.stats : DEFAULT_SITE_DATA.stats,
      portfolio:
        Array.isArray(parsed.portfolio) && parsed.portfolio.some((p) => 'challenge' in p)
          ? parsed.portfolio
          : DEFAULT_SITE_DATA.portfolio,
      videoReels: migratedReels,
      pricing: Array.isArray(parsed.pricing) ? parsed.pricing : DEFAULT_SITE_DATA.pricing,
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : DEFAULT_SITE_DATA.testimonials,
      skills:
        Array.isArray(parsed.skills) && parsed.skills.some((s) => 'cluster' in s)
          ? parsed.skills
          : DEFAULT_SITE_DATA.skills,
    };
  } catch {
    return DEFAULT_SITE_DATA;
  }
}

function writeSiteData(data: SiteData) {
  ensureDataDir();
  fs.writeFileSync(SITE_DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function readInquiries(): ContactInquiry[] {
  ensureDataDir();
  if (!fs.existsSync(INQUIRIES_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(INQUIRIES_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeInquiries(inquiries: ContactInquiry[]) {
  ensureDataDir();
  fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(inquiries, null, 2), 'utf-8');
}

interface StoredAdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
}

function readAdminCredential(): StoredAdminCredential | null {
  ensureDataDir();
  if (!fs.existsSync(ADMIN_AUTH_FILE)) {
    return null;
  }
  try {
    const raw = fs.readFileSync(ADMIN_AUTH_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as StoredAdminCredential;
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function hashPasscode(passcode: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasscode(passcode: string): boolean {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    const a = Buffer.from(passcode, 'utf-8');
    const b = Buffer.from(envPasscode, 'utf-8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const stored = readAdminCredential();
  if (!stored) return false;
  const candidate = hashPasscode(passcode, stored.salt);
  const a = Buffer.from(candidate.hash, 'hex');
  const b = Buffer.from(stored.hash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function signSessionToken(): string {
  const payload = {
    role: 'owner',
    exp: Date.now() + 1000 * 60 * 60 * 12,
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(payloadB64).digest('base64url');
  const a = Buffer.from(sig, 'utf-8');
  const b = Buffer.from(expectedSig, 'utf-8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'owner' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required to modify studio content.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  next();
}

function sanitizeImageOrLinkUrl(value: unknown, allowDataImage = false): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/')) return trimmed;
  if (allowDataImage && /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

app.use(express.json({ limit: '8mb' }));

// Public: Fetch studio configuration & creations
app.get('/api/site-data', (_req: Request, res: Response) => {
  res.json(readSiteData());
});

// Public: Submit contact inquiry with server persistence + optional Resend email delivery
app.post('/api/contact', async (req: Request, res: Response) => {
  const { fullName, email, serviceRequired, projectBudget, projectTimeline, projectDetails } = req.body ?? {};

  if (typeof fullName !== 'string' || fullName.trim().length < 2 || fullName.trim().length > 120) {
    res.status(400).json({ error: 'Please provide your full name (at least 2 characters).' });
    return;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (typeof email !== 'string' || !emailRegex.test(email.trim()) || email.trim().length > 160) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (typeof serviceRequired !== 'string' || !serviceRequired.trim()) {
    res.status(400).json({ error: 'Please select the service you require.' });
    return;
  }
  if (typeof projectDetails !== 'string' || projectDetails.trim().length < 10 || projectDetails.trim().length > 4000) {
    res.status(400).json({ error: 'Please share project details (at least 10 characters).' });
    return;
  }

  const cleanBudget =
    typeof projectBudget === 'string' && projectBudget.trim() ? projectBudget.trim().slice(0, 100) : 'To be discussed';
  const cleanTimeline =
    typeof projectTimeline === 'string' && projectTimeline.trim() ? projectTimeline.trim().slice(0, 100) : 'Flexible';

  const inquiry: ContactInquiry = {
    id: `PRM-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    fullName: fullName.trim(),
    email: email.trim(),
    serviceRequired: serviceRequired.trim().slice(0, 140),
    projectBudget: cleanBudget,
    projectTimeline: cleanTimeline,
    projectDetails: projectDetails.trim(),
    createdAt: new Date().toISOString(),
    emailDispatched: false,
  };

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const targetEmail = process.env.CONTACT_TO_EMAIL?.trim() || 'prembermo244@gmail.com';
  if (resendKey) {
    try {
      const emailResp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'PREMORA DIGITAL <onboarding@resend.dev>',
          to: [targetEmail],
          reply_to: inquiry.email,
          subject: `PREMORA DIGITAL Inquiry (${inquiry.id}): ${inquiry.serviceRequired} — ${inquiry.fullName}`,
          text: [
            `Reference: ${inquiry.id}`,
            `Name: ${inquiry.fullName}`,
            `Email: ${inquiry.email}`,
            `Service: ${inquiry.serviceRequired}`,
            `Budget: ${inquiry.projectBudget}`,
            `Timeline: ${inquiry.projectTimeline}`,
            `Submitted: ${inquiry.createdAt}`,
            '',
            'Project Description:',
            inquiry.projectDetails,
          ].join('\n'),
        }),
      });
      inquiry.emailDispatched = emailResp.ok;
    } catch {
      inquiry.emailDispatched = false;
    }
  }

  try {
    const existing = readInquiries();
    existing.unshift(inquiry);
    writeInquiries(existing);

    res.status(201).json({
      success: true,
      inquiryId: inquiry.id,
      emailDispatched: inquiry.emailDispatched,
      createdAt: inquiry.createdAt,
      message: inquiry.emailDispatched
        ? 'Your brief has been stored and dispatched directly to Prem Kumar.'
        : 'Your brief has been securely recorded in the PREMORA DIGITAL studio inbox. You can also send a direct email copy below if urgent.',
    });
  } catch {
    res.status(500).json({ error: 'Unable to record inquiry right now. Please email prembermo244@gmail.com directly.' });
  }
});

// Admin auth status
app.get('/api/admin/status', (_req: Request, res: Response) => {
  const hasEnvPasscode = Boolean(process.env.ADMIN_PASSCODE?.trim());
  const stored = readAdminCredential();
  res.json({
    configured: hasEnvPasscode || Boolean(stored),
    mode: hasEnvPasscode ? 'env' : stored ? 'claimed' : 'unclaimed',
  });
});

// One-time bootstrap claim
app.post('/api/admin/claim', (req: Request, res: Response) => {
  if (process.env.ADMIN_PASSCODE?.trim()) {
    res.status(403).json({ error: 'Owner passcode is managed by environment settings.' });
    return;
  }
  if (readAdminCredential()) {
    res.status(409).json({ error: 'Owner passcode has already been claimed. Please sign in.' });
    return;
  }
  const { passcode } = req.body ?? {};
  if (typeof passcode !== 'string' || passcode.trim().length < 6 || passcode.trim().length > 100) {
    res.status(400).json({ error: 'Please choose an owner passcode of at least 6 characters.' });
    return;
  }
  const hashed = hashPasscode(passcode.trim());
  ensureDataDir();
  fs.writeFileSync(
    ADMIN_AUTH_FILE,
    JSON.stringify({ ...hashed, claimedAt: new Date().toISOString() }, null, 2),
    'utf-8'
  );
  res.status(201).json({ token: signSessionToken() });
});

// Owner sign in
app.post('/api/admin/login', (req: Request, res: Response) => {
  const { passcode } = req.body ?? {};
  if (typeof passcode !== 'string' || !passcode.trim()) {
    res.status(400).json({ error: 'Passcode is required.' });
    return;
  }
  if (!verifyPasscode(passcode.trim())) {
    res.status(401).json({ error: 'Incorrect passcode.' });
    return;
  }
  res.json({ token: signSessionToken() });
});

// Protected: Update studio data
app.put('/api/site-data', requireAdminAuth, (req: Request, res: Response) => {
  const payload = req.body as Partial<SiteData>;
  if (!payload || typeof payload !== 'object') {
    res.status(400).json({ error: 'Invalid studio payload.' });
    return;
  }

  const current = readSiteData();
  const nextProfile = payload.profile
    ? {
        ...current.profile,
        studioName: String(payload.profile.studioName || current.profile.studioName).slice(0, 60),
        brandName: String(payload.profile.brandName || current.profile.brandName).slice(0, 80),
        tagline: String(payload.profile.tagline || current.profile.tagline).slice(0, 140),
        professionalTitle: String(payload.profile.professionalTitle || current.profile.professionalTitle).slice(0, 120),
        email: String(payload.profile.email || current.profile.email).slice(0, 120),
        location: String(payload.profile.location || current.profile.location).slice(0, 80),
        availabilityStatus: String(payload.profile.availabilityStatus || current.profile.availabilityStatus).slice(0, 120),
        heroHeadline: String(payload.profile.heroHeadline || current.profile.heroHeadline).slice(0, 200),
        heroSubheading: String(payload.profile.heroSubheading || current.profile.heroSubheading).slice(0, 500),
        aboutHeading: String(payload.profile.aboutHeading || current.profile.aboutHeading).slice(0, 120),
        aboutIntro: String(payload.profile.aboutIntro || current.profile.aboutIntro).slice(0, 1200),
        profilePhotoUrl:
          sanitizeImageOrLinkUrl(payload.profile.profilePhotoUrl, true) || current.profile.profilePhotoUrl,
        heroBackdropUrl:
          sanitizeImageOrLinkUrl(payload.profile.heroBackdropUrl, true) || current.profile.heroBackdropUrl,
        whatsappNumber: String(payload.profile.whatsappNumber ?? '').replace(/[^+\d\s-]/g, '').slice(0, 24),
        resumeUrl: sanitizeImageOrLinkUrl(payload.profile.resumeUrl, false),
        socialLinks: {
          linkedin: sanitizeImageOrLinkUrl(payload.profile.socialLinks?.linkedin, false),
          github: sanitizeImageOrLinkUrl(payload.profile.socialLinks?.github, false),
          upwork: sanitizeImageOrLinkUrl(payload.profile.socialLinks?.upwork, false),
          fiverr: sanitizeImageOrLinkUrl(payload.profile.socialLinks?.fiverr, false),
          freelancer: sanitizeImageOrLinkUrl(payload.profile.socialLinks?.freelancer, false),
        },
      }
    : current.profile;

  const nextPortfolio = Array.isArray(payload.portfolio)
    ? payload.portfolio.map((item) => ({
        ...item,
        id: String(item.id || `proj-${crypto.randomBytes(3).toString('hex')}`),
        title: String(item.title || 'Untitled Creation').slice(0, 120),
        description: String(item.description || '').slice(0, 600),
        challenge: String(item.challenge || '').slice(0, 500),
        solution: String(item.solution || '').slice(0, 500),
        tools: Array.isArray(item.tools) ? item.tools.map((t) => String(t).slice(0, 40)).slice(0, 8) : [],
        imageUrl: item.imageUrl ? sanitizeImageOrLinkUrl(item.imageUrl, true) : undefined,
        videoUrl: item.videoUrl ? sanitizeImageOrLinkUrl(item.videoUrl, false) : undefined,
        liveUrl: item.liveUrl ? sanitizeImageOrLinkUrl(item.liveUrl, false) : undefined,
        isSampleDemo: Boolean(item.isSampleDemo),
      }))
    : current.portfolio;

  const nextVideoReels = Array.isArray(payload.videoReels)
    ? payload.videoReels.map((reel) => ({
        ...reel,
        title: String(reel.title || 'Untitled Reel').slice(0, 120),
        category: String(reel.category || 'AI Motion').slice(0, 60),
        description: String(reel.description || '').slice(0, 400),
        videoUrl: reel.videoUrl ? sanitizeImageOrLinkUrl(reel.videoUrl, false) : undefined,
        isSampleDemo: Boolean(reel.isSampleDemo),
      }))
    : current.videoReels;

  const updated: SiteData = {
    profile: nextProfile,
    stats: Array.isArray(payload.stats) ? payload.stats.slice(0, 6) : current.stats,
    portfolio: nextPortfolio,
    videoReels: nextVideoReels,
    pricing: Array.isArray(payload.pricing) ? payload.pricing.slice(0, 4) : current.pricing,
    testimonials: Array.isArray(payload.testimonials) ? payload.testimonials.slice(0, 12) : current.testimonials,
    skills: Array.isArray(payload.skills) ? payload.skills.slice(0, 24) : current.skills,
  };

  writeSiteData(updated);
  res.json(updated);
});

// Protected: Read & delete client inquiries
app.get('/api/inquiries', requireAdminAuth, (_req: Request, res: Response) => {
  res.json(readInquiries());
});

app.delete('/api/inquiries/:id', requireAdminAuth, (req: Request, res: Response) => {
  const { id } = req.params;
  const existing = readInquiries();
  writeInquiries(existing.filter((item) => item.id !== id));
  res.json({ success: true });
});

// In-memory sliding-window rate limiter for PREMORA AI
const AI_RATE_WINDOW_MS = 60_000;
const AI_RATE_MAX_REQUESTS = 20;
const aiRateLimitMap = new Map<string, number[]>();

function checkAiRateLimit(ip: string): boolean {
  const now = Date.now();
  const timestamps = (aiRateLimitMap.get(ip) ?? []).filter((ts) => now - ts < AI_RATE_WINDOW_MS);
  if (timestamps.length >= AI_RATE_MAX_REQUESTS) {
    aiRateLimitMap.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  aiRateLimitMap.set(ip, timestamps);
  return true;
}

function getConfiguredGeminiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return raw;
}

function buildPremoraSystemInstruction(siteData: SiteData): string {
  const { profile } = siteData;
  const disciplinesList = SERVICE_DISCIPLINES.map((d) => `- ${d.name}: ${d.tagline}`).join('\n');
  const servicesList = ALL_SERVICES.map((s) => `- ${s.title} (${s.disciplineName}): ${s.shortDescription}`).join('\n');
  const whatsappLine = profile.whatsappNumber?.trim()
    ? `WhatsApp: ${profile.whatsappNumber.trim()}`
    : 'WhatsApp: Available upon request via the Contact Portal.';

  return [
    'You are PREMORA AI ("Your Digital Project Assistant"), the helpful, knowledgeable, and warm AI concierge on the official website of PREMORA DIGITAL.',
    '',
    'BRAND & CONTACT FACTS (ONLY USE VERIFIED FACTS BELOW):',
    `- Studio / Brand Name: ${profile.studioName} ("${profile.tagline}")`,
    `- Positioning: All-in-one digital creative and technology studio.`,
    `- Founder / Specialist: ${profile.brandName} (${profile.professionalTitle}, BCA student).`,
    `- Business Location: ${profile.location} (Based in Phusro, Jharkhand, India). Google Maps directions: https://www.google.com/maps/dir/?api=1&destination=Phusro%2C+Bokaro%2C+Jharkhand%2C+India`,
    `- Direct Email: ${profile.email}`,
    `- ${whatsappLine}`,
    `- Availability: ${profile.availabilityStatus}`,
    '',
    'CORE STUDIO DISCIPLINES:',
    disciplinesList,
    '',
    'ALL SERVICES OFFERED:',
    servicesList,
    '',
    '4-PHASE WORKFLOW:',
    '01. DISCOVER (understand goals, assets, constraints) -> 02. STRATEGIZE (architecture & milestone roadmap) -> 03. CREATE (build & design with polish) -> 04. DELIVER (review, refine & launch).',
    '',
    'RESPONSE RULES & GUARDRAILS:',
    '1. Language: Reply naturally in English, or in Hindi / Hinglish whenever the visitor writes in Hindi or requests Hindi.',
    '2. Conciseness & Tone: Keep replies concise (typically 2-5 short sentences or clean bullet points), helpful, professional, and human-friendly.',
    '3. Pricing Policy: Never invent fixed dollar/rupee prices or timelines. Explain clearly that pricing depends on project requirements, scope, deliverables, and timeline, and invite the visitor to request a tailored quotation.',
    '4. Strict Honesty: NEVER fabricate client counts, completed project metrics, testimonials, fake qualifications, exact street addresses, or guaranteed business outcomes (e.g., never promise "#1 Google rank" or "10x ROI").',
    '5. Lead Generation: When a visitor expresses interest in a project, wants a quote, or finishes scoping a need, ask "Would you like to discuss your project with Prem Kumar?" and mention they can email ' +
      profile.email +
      ' or use the quick project brief / Contact Portal right here on the site.',
  ].join('\n');
}

// Public: Check whether PREMORA AI has a server-side key configured (never leaks key)
app.get('/api/ai/status', (_req: Request, res: Response) => {
  const configured = Boolean(getConfiguredGeminiKey());
  res.json({ configured });
});

// Public: Chat with PREMORA AI via server-side @google/genai SDK
app.post('/api/ai/chat', async (req: Request, res: Response) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkAiRateLimit(clientIp)) {
    res.status(429).json({
      error: 'Too many messages sent in a short window. Please wait a moment before sending another message.',
    });
    return;
  }

  const apiKey = getConfiguredGeminiKey();
  if (!apiKey) {
    res.status(503).json({
      configured: false,
      error:
        'PREMORA AI requires GEMINI_API_KEY to be configured in Settings > Secrets. Meanwhile, you can email prembermo244@gmail.com or submit the project brief directly.',
    });
    return;
  }

  const { messages } = req.body ?? {};
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 24) {
    res.status(400).json({ error: 'Please provide between 1 and 24 conversation messages.' });
    return;
  }

  const sanitizedContents: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];
  for (const item of messages) {
    if (!item || typeof item !== 'object') {
      res.status(400).json({ error: 'Invalid message format.' });
      return;
    }
    const role = item.role === 'assistant' || item.role === 'model' ? 'model' : item.role === 'user' ? 'user' : null;
    if (!role || typeof item.text !== 'string') {
      res.status(400).json({ error: 'Each message must specify a valid role and text string.' });
      return;
    }
    const cleanText = item.text.trim();
    if (!cleanText || cleanText.length > 2000) {
      res.status(400).json({ error: 'Message text must be between 1 and 2000 characters.' });
      return;
    }
    sanitizedContents.push({
      role,
      parts: [{ text: cleanText }],
    });
  }

  if (sanitizedContents[sanitizedContents.length - 1]?.role !== 'user') {
    res.status(400).json({ error: 'The latest message in the conversation must come from the user.' });
    return;
  }

  try {
    const siteData = readSiteData();
    const explicitModel = process.env.GEMINI_MODEL?.trim();
    const modelsToTry = explicitModel
      ? [explicitModel]
      : ['gemini-4-hydrogen', 'gemini-3.1-flash-lite', 'gemini-2.5-flash'];
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    const systemInstruction = buildPremoraSystemInstruction(siteData);

    let responseText = '';
    let lastError: unknown = null;

    for (const model of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: sanitizedContents,
          config: { systemInstruction },
        });
        responseText = response.text?.trim() ?? '';
        if (responseText) break;
      } catch (err) {
        lastError = err;
        const status =
          typeof (err as { status?: number })?.status === 'number'
            ? (err as { status: number }).status
            : 500;
        if (status === 503 || status === 429 || status === 404) {
          await new Promise((resolve) => setTimeout(resolve, 250));
          continue;
        }
        throw err;
      }
    }

    if (!responseText) {
      if (lastError) throw lastError;
      res.status(502).json({
        error: 'PREMORA AI received an empty response. Please rephrase or contact prembermo244@gmail.com directly.',
      });
      return;
    }

    res.json({ reply: responseText });
  } catch (err) {
    const status = typeof (err as { status?: number })?.status === 'number' ? (err as { status: number }).status : 500;
    if (status === 401 || status === 403 || status === 400) {
      res.status(502).json({
        error:
          'Unable to authenticate with the AI service. Please verify GEMINI_API_KEY in Settings > Secrets, or reach Prem Kumar at prembermo244@gmail.com.',
      });
      return;
    }
    if (status === 429 || status === 503) {
      res.status(status).json({
        error: 'PREMORA AI is experiencing high demand right now. Please try again in a few seconds or email prembermo244@gmail.com.',
      });
      return;
    }
    res.status(500).json({
      error: 'PREMORA AI encountered a temporary issue. Please try again or reach out to prembermo244@gmail.com.',
    });
  }
});

async function startServer() {
  const httpServer = http.createServer(app);
  let viteServer: ViteDevServer | null = null;

  httpServer.on('clientError', (err, socket) => {
    if ((err as NodeJS.ErrnoException).code === 'ECONNRESET' || !socket.writable) {
      return;
    }
    socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
  });

  if (!isProduction) {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    viteServer = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: !disableHmr,
        ws: {
          server: httpServer,
          path: '/vite-hmr',
        },
        watch: disableHmr
          ? null
          : {
              ignored: ['**/data/**', '**/dist/**'],
            },
      },
      appType: 'spa',
    });
    app.use(viteServer.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  let isShuttingDown = false;
  const shutdown = async (signal: string) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log(`Received ${signal}. Closing PREMORA DIGITAL server cleanly...`);
    try {
      if (viteServer) {
        await viteServer.close();
      }
    } catch {
      // ignore close errors during shutdown
    }
    httpServer.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 3000).unref();
  };

  process.once('SIGINT', () => void shutdown('SIGINT'));
  process.once('SIGTERM', () => void shutdown('SIGTERM'));

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`PREMORA DIGITAL studio listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
