export type StudioPage = 'home' | 'services' | 'playground' | 'work' | 'about' | 'contact' | 'not-found';

export type ServiceDisciplineKey =
  | 'ai-creative'
  | 'web-dev'
  | 'data-analytics'
  | 'graphic-design'
  | 'digital-business'
  | 'video-documents';

export interface ServiceItem {
  id: string;
  disciplineKey: ServiceDisciplineKey;
  disciplineName: string;
  title: string;
  shortDescription: string;
  deliverables: string[];
  tools: string[];
  samplePreviewNote: string;
  sampleImageUrl?: string;
  iconName: string;
}

export type CreationCategory =
  | 'AI Creations'
  | 'Websites'
  | 'Data Analytics'
  | 'Power BI'
  | 'Excel'
  | 'Graphic Design'
  | 'Video Editing'
  | 'Digital Business Solutions';

export interface CreationProject {
  id: string;
  title: string;
  category: CreationCategory;
  description: string;
  challenge: string;
  solution: string;
  tools: string[];
  imageUrl?: string;
  videoUrl?: string;
  visualPreset?: 'powerbi' | 'excel' | 'graphic' | 'video' | 'business' | 'ai' | 'web' | 'analytics';
  isSampleDemo: boolean;
  liveUrl?: string;
}

export interface VideoReelItem {
  id: string;
  title: string;
  category: string;
  description: string;
  proceduralPreset: 'neural-waves' | 'kinetic-studio' | 'spatial-orbit';
  videoUrl?: string;
  isSampleDemo: boolean;
}

export interface HeroStat {
  id: string;
  value: string;
  label: string;
}

export interface PricingPackage {
  id: string;
  tier: 'Basic' | 'Standard' | 'Premium';
  subtitle: string;
  price: string;
  deliveryTime: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

export interface TestimonialItem {
  id: string;
  isPlaceholder: boolean;
  clientName: string;
  clientRole: string;
  projectType: string;
  quote: string;
  platform: string;
}

export interface SkillNode {
  id: string;
  name: string;
  cluster: 'AI & Creative' | 'Web Engineering' | 'Data & BI' | 'Business & Media';
  levelLabel: string;
  summary: string;
  tools: string[];
}

export interface SocialLinks {
  linkedin: string;
  github: string;
  upwork: string;
  fiverr: string;
  freelancer: string;
}

export interface SiteProfile {
  studioName: string;
  brandName: string;
  tagline: string;
  professionalTitle: string;
  email: string;
  location: string;
  availabilityStatus: string;
  heroHeadline: string;
  heroSubheading: string;
  aboutHeading: string;
  aboutIntro: string;
  profilePhotoUrl: string;
  heroBackdropUrl: string;
  whatsappNumber: string;
  resumeUrl: string;
  socialLinks: SocialLinks;
}

export interface SiteData {
  profile: SiteProfile;
  stats: HeroStat[];
  portfolio: CreationProject[];
  videoReels: VideoReelItem[];
  pricing: PricingPackage[];
  testimonials: TestimonialItem[];
  skills: SkillNode[];
}

export interface ContactInquiry {
  id: string;
  fullName: string;
  email: string;
  serviceRequired: string;
  projectBudget: string;
  projectTimeline: string;
  projectDetails: string;
  createdAt: string;
  emailDispatched: boolean;
}
