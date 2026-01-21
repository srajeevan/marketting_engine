
import React from 'react';
import {
  ContentBucket,
  ContentBucketMeta,
  ContentFormat,
  Platform,
  PostingCadence,
  AutomationSettings,
  PlatformContentConfig
} from './types';

export const COLORS = {
  primary: '#00ff55',
  bgDark: '#0c0c0d',
  surfaceDark: '#161618',
  borderDark: '#273a2d',
};

export const INITIAL_BRIEF = {
  name: "Marketing Engine",
  url: "https://marketing-engine.ai",
  valueProp: "Autonomous high-signal social content for developers who hate marketing.",
  painPoints: ["Content Fatigue", "Marketing Procrastination", "Inconsistent Posting"],
  personas: ["Solo Founders", "SaaS Developers", "Indie Hacker"],
  features: ["AI DNA Extraction", "Auto-Vibe Syncing", "Meme Synthesis"]
};

export const PILLARS_INITIAL = [
  {
    id: '1',
    name: 'Automation Utility',
    description: 'Focus on time saved via AI DNA extraction',
    active: true,
    angles: [
      { id: 'a1', text: 'How Marketing Engine turns a single URL into 30 days of high-signal content.', active: true, tags: ['#Automation', '#Efficiency'] },
      { id: 'a2', text: 'Stop wasting 4 hours a day on social media—let the Engine handle the voodoo.', active: true, tags: ['#SaveTime'] }
    ]
  },
  {
    id: '2',
    name: 'Native Platform Vibe',
    description: 'Showcasing the Vibe-Sync engine',
    active: true,
    angles: [
      { id: 'a3', text: 'Why X hooks and Reddit utility are worlds apart, and how we solve it.', active: true, tags: ['#VibeSync', '#PlatformNative'] },
      { id: 'a4', text: 'The secret to getting Reddit approval: zero marketing hype.', active: true, tags: ['#RedditStrategy'] }
    ]
  },
  {
    id: '3',
    name: 'Meme Engineering',
    description: 'Cultural engineering via AI visuals',
    active: true,
    angles: [
      { id: 'a5', text: 'Synthesizing dev-culture memes that actually resonate with builders.', active: true, tags: ['#Memes', '#DevCulture'] }
    ]
  }
];

export interface MemeTemplate {
  id: string;
  name: string;
  imageUrl: string;
  category: 'CLASSIC' | 'GROWTH' | 'CODING' | 'SaaS';
}

export const MEME_TEMPLATES: MemeTemplate[] = [
  { id: 'distracted', name: 'Distracted Dev', imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=600', category: 'SaaS' },
  { id: 'brain', name: 'Expanding Brain', imageUrl: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&q=80&w=600', category: 'GROWTH' },
  { id: 'fine', name: 'This is Fine', imageUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=600', category: 'CODING' },
  { id: 'change-my-mind', name: 'Change My Mind', imageUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=600', category: 'CLASSIC' },
  { id: 'drake', name: 'The Approval', imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=600', category: 'CLASSIC' },
  { id: 'stonks', name: 'Stonks Only', imageUrl: 'https://images.unsplash.com/photo-1611974714024-46961725b84d?auto=format&fit=crop&q=80&w=600', category: 'GROWTH' },
  { id: 'button', name: 'Hard Decision', imageUrl: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&q=80&w=600', category: 'CODING' },
  { id: 'gigachad', name: 'The Alpha Dev', imageUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=600', category: 'CLASSIC' },
];

// ============================================
// AUTOMATION ENGINE CONSTANTS
// ============================================

// Content bucket metadata for UI display
export const CONTENT_BUCKETS: Record<ContentBucket, ContentBucketMeta> = {
  DEMAND_CAPTURE: {
    label: 'Demand Capture',
    description: 'Tutorials, comparisons, how-tos for high-intent searches',
    icon: 'search',
    color: 'text-blue-400'
  },
  DEMAND_CREATION: {
    label: 'Demand Creation',
    description: 'Before/after, origin stories, hot takes that create desire',
    icon: 'bolt',
    color: 'text-yellow-400'
  },
  PROOF: {
    label: 'Social Proof',
    description: 'Testimonials, build logs, screen recordings',
    icon: 'verified',
    color: 'text-green-400'
  },
  CONVERSION: {
    label: 'Conversion',
    description: 'Demos, offers, direct CTAs',
    icon: 'trending_up',
    color: 'text-purple-400'
  }
};

// Which content formats work on which platforms
export const PLATFORM_FORMATS: Record<Platform, ContentFormat[]> = {
  'X': ['THREAD', 'HOT_TAKE', 'BUILD_LOG'],
  'LinkedIn': ['CASE_STUDY', 'CAROUSEL'],
  'Instagram': ['REEL', 'CAROUSEL'],
  'TikTok': ['REEL'],
  'Threads': ['HOT_TAKE', 'BUILD_LOG'],
  'Reddit': ['UTILITY_POST']
};

// Default bucket weights for balanced content mix (must sum to 100)
export const DEFAULT_BUCKET_WEIGHTS: Record<ContentBucket, number> = {
  DEMAND_CAPTURE: 25,
  DEMAND_CREATION: 35,
  PROOF: 25,
  CONVERSION: 15
};

// Cadence to posts per day mapping
export const CADENCE_MAP: Record<PostingCadence, number> = {
  LOW: 1,
  STANDARD: 2,
  HIGH: 3
};

// Default platform config (X enabled, others disabled)
const DEFAULT_X_CONFIG: PlatformContentConfig = {
  platform: 'X',
  enabled: true,
  cadence: 'STANDARD',
  preferredFormats: ['THREAD', 'HOT_TAKE', 'BUILD_LOG'],
  bucketWeights: DEFAULT_BUCKET_WEIGHTS
};

// Default automation settings
export const DEFAULT_AUTOMATION_SETTINGS: AutomationSettings = {
  autoMode: false,                    // Start with manual mode (DRAFT)
  globalCadence: 'STANDARD',          // 2 posts per day
  bufferDays: 7,                      // Maintain 7 days of content ahead
  platformConfigs: [
    DEFAULT_X_CONFIG,
    { platform: 'LinkedIn', enabled: false, cadence: 'LOW', preferredFormats: ['CASE_STUDY'], bucketWeights: DEFAULT_BUCKET_WEIGHTS },
    { platform: 'Instagram', enabled: false, cadence: 'LOW', preferredFormats: ['REEL', 'CAROUSEL'], bucketWeights: DEFAULT_BUCKET_WEIGHTS },
    { platform: 'TikTok', enabled: false, cadence: 'LOW', preferredFormats: ['REEL'], bucketWeights: DEFAULT_BUCKET_WEIGHTS },
    { platform: 'Threads', enabled: false, cadence: 'LOW', preferredFormats: ['HOT_TAKE'], bucketWeights: DEFAULT_BUCKET_WEIGHTS },
    { platform: 'Reddit', enabled: false, cadence: 'LOW', preferredFormats: ['UTILITY_POST'], bucketWeights: DEFAULT_BUCKET_WEIGHTS }
  ],
  lastGenerationRun: '',
  dailyBuildInPublic: true            // Auto-generate daily shipping updates
};
