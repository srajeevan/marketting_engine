/**
 * Automation Engine Service
 * Handles automatic content generation and queue management
 */

import {
  ProductBrief,
  ScheduledPost,
  SystemLog,
  Platform,
  PlatformConnection,
  AutomationSettings,
  PlatformContentConfig,
  ContentBucket,
  ContentFormat,
  PostingCadence
} from '../types';
import { generateBucketContent } from './gemini';
import { CADENCE_MAP, PLATFORM_FORMATS, DEFAULT_BUCKET_WEIGHTS } from '../constants';

// ============================================
// QUEUE HEALTH ANALYSIS
// ============================================

export interface QueueHealth {
  totalScheduled: number;
  byPlatform: Record<Platform, number>;
  daysAhead: number;
  gapsDetected: string[]; // dates with no content
  needsGeneration: boolean;
}

export function analyzeQueueHealth(
  queue: ScheduledPost[],
  settings: AutomationSettings
): QueueHealth {
  const now = new Date();
  const futureDate = new Date(now);
  futureDate.setDate(futureDate.getDate() + settings.bufferDays);

  // Filter to future posts only (not SENT or past)
  const futurePosts = queue.filter(post => {
    const postDate = new Date(post.time);
    return postDate > now && (post.status === 'DRAFT' || post.status === 'READY');
  });

  // Count by platform
  const byPlatform: Record<Platform, number> = {
    'X': 0, 'LinkedIn': 0, 'Instagram': 0, 'TikTok': 0, 'Threads': 0, 'Reddit': 0
  };
  futurePosts.forEach(post => {
    byPlatform[post.platform]++;
  });

  // Find the furthest scheduled post
  let maxDate = now;
  futurePosts.forEach(post => {
    const postDate = new Date(post.time);
    if (postDate > maxDate) maxDate = postDate;
  });

  const daysAhead = Math.floor((maxDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  // Detect gaps - days with no scheduled content
  const gapsDetected: string[] = [];
  for (let i = 1; i <= settings.bufferDays; i++) {
    const checkDate = new Date(now);
    checkDate.setDate(checkDate.getDate() + i);
    const dateStr = checkDate.toISOString().split('T')[0];

    const hasPost = futurePosts.some(post =>
      post.time.startsWith(dateStr)
    );

    if (!hasPost) {
      gapsDetected.push(dateStr);
    }
  }

  return {
    totalScheduled: futurePosts.length,
    byPlatform,
    daysAhead,
    gapsDetected,
    needsGeneration: daysAhead < settings.bufferDays || gapsDetected.length > 0
  };
}

// ============================================
// BUCKET SELECTION
// ============================================

export function selectNextBucket(
  config: PlatformContentConfig,
  recentPosts: ScheduledPost[]
): ContentBucket {
  const weights = config.bucketWeights || DEFAULT_BUCKET_WEIGHTS;

  // Get recent bucket distribution (last 10 posts)
  const recentBuckets = recentPosts
    .filter(p => p.platform === config.platform && p.bucket)
    .slice(-10)
    .map(p => p.bucket!);

  // Count recent usage
  const recentCounts: Record<ContentBucket, number> = {
    DEMAND_CAPTURE: 0,
    DEMAND_CREATION: 0,
    PROOF: 0,
    CONVERSION: 0
  };
  recentBuckets.forEach(b => recentCounts[b]++);

  // Calculate selection weights (prefer underrepresented buckets)
  const buckets: ContentBucket[] = ['DEMAND_CAPTURE', 'DEMAND_CREATION', 'PROOF', 'CONVERSION'];
  const adjustedWeights = buckets.map(bucket => {
    const baseWeight = weights[bucket] || 25;
    const recentUsage = recentCounts[bucket];
    // Reduce weight if recently used, increase if underused
    return Math.max(1, baseWeight - (recentUsage * 5));
  });

  // Weighted random selection
  const totalWeight = adjustedWeights.reduce((a, b) => a + b, 0);
  let random = Math.random() * totalWeight;

  for (let i = 0; i < buckets.length; i++) {
    random -= adjustedWeights[i];
    if (random <= 0) return buckets[i];
  }

  return 'DEMAND_CREATION'; // Default fallback
}

// ============================================
// POSTING SLOT CALCULATION
// ============================================

export function calculatePostingSlots(
  platform: Platform,
  cadence: PostingCadence,
  startDate: Date,
  days: number
): Date[] {
  const postsPerDay = CADENCE_MAP[cadence];
  const slots: Date[] = [];

  // Default posting windows (hours in local time)
  const postingHours = [9, 12, 17, 20]; // 9am, 12pm, 5pm, 8pm

  for (let day = 0; day < days; day++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + day);

    // Select posting hours based on cadence
    const selectedHours = postingHours.slice(0, postsPerDay);

    selectedHours.forEach(hour => {
      const slot = new Date(date);
      slot.setHours(hour, Math.floor(Math.random() * 30), 0, 0); // Random minute 0-29
      slots.push(slot);
    });
  }

  return slots;
}

// ============================================
// CONTENT GENERATION
// ============================================

export async function generatePostForSlot(
  brief: ProductBrief,
  config: PlatformContentConfig,
  scheduledTime: Date,
  recentPosts: ScheduledPost[],
  autoMode: boolean
): Promise<ScheduledPost> {
  const bucket = selectNextBucket(config, recentPosts);
  const formats = config.preferredFormats.length > 0
    ? config.preferredFormats
    : PLATFORM_FORMATS[config.platform];
  const format = formats[Math.floor(Math.random() * formats.length)];

  console.log(`[AutoEngine] Generating ${bucket} ${format} for ${config.platform}`);

  const result = await generateBucketContent(brief, config.platform, bucket, format);

  return {
    id: `auto_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    platform: config.platform,
    content: result.content,
    time: scheduledTime.toISOString(),
    status: autoMode ? 'READY' : 'DRAFT',
    bucket: result.bucket,
    format: result.format,
    isAutoGenerated: true,
    generatedAt: new Date().toISOString()
  };
}

// ============================================
// MAIN AUTOMATION CYCLE
// ============================================

export interface AutomationResult {
  newPosts: ScheduledPost[];
  logs: SystemLog[];
  health: QueueHealth;
}

export async function runAutomationCycle(
  brief: ProductBrief,
  settings: AutomationSettings,
  currentQueue: ScheduledPost[],
  connections: PlatformConnection[]
): Promise<AutomationResult> {
  const logs: SystemLog[] = [];
  const newPosts: ScheduledPost[] = [];

  const createLog = (message: string, type: 'INFO' | 'SUCCESS' | 'ERROR' | 'SYSTEM'): SystemLog => ({
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    message,
    type
  });

  // Check if we have a valid brief
  if (!brief.name || brief.name === 'Marketing Engine') {
    logs.push(createLog('[AutoEngine] Skipping: No product DNA configured', 'INFO'));
    return { newPosts, logs, health: analyzeQueueHealth(currentQueue, settings) };
  }

  // Analyze current queue health
  const health = analyzeQueueHealth(currentQueue, settings);
  logs.push(createLog(`[AutoEngine] Queue health: ${health.daysAhead} days ahead, ${health.gapsDetected.length} gaps`, 'INFO'));

  if (!health.needsGeneration) {
    logs.push(createLog('[AutoEngine] Queue is healthy, no generation needed', 'INFO'));
    return { newPosts, logs, health };
  }

  // Get enabled and connected platforms
  const enabledConfigs = settings.platformConfigs.filter(config => {
    if (!config.enabled) return false;
    const connection = connections.find(c => c.platform === config.platform);
    // For now, allow generation even without connection (user might connect later)
    return true;
  });

  if (enabledConfigs.length === 0) {
    logs.push(createLog('[AutoEngine] No platforms enabled for automation', 'INFO'));
    return { newPosts, logs, health };
  }

  // Generate content for each enabled platform
  for (const config of enabledConfigs) {
    try {
      // Calculate how many posts we need
      const existingForPlatform = currentQueue.filter(
        p => p.platform === config.platform &&
        new Date(p.time) > new Date() &&
        (p.status === 'DRAFT' || p.status === 'READY')
      );

      const postsPerDay = CADENCE_MAP[config.cadence];
      const targetPosts = settings.bufferDays * postsPerDay;
      const postsNeeded = Math.max(0, targetPosts - existingForPlatform.length);

      if (postsNeeded === 0) {
        logs.push(createLog(`[AutoEngine] ${config.platform} queue is full`, 'INFO'));
        continue;
      }

      // Limit generation to avoid overwhelming the API
      const postsToGenerate = Math.min(postsNeeded, 3); // Max 3 per cycle per platform

      logs.push(createLog(`[AutoEngine] Generating ${postsToGenerate} posts for ${config.platform}`, 'INFO'));

      // Find the next available slot
      const lastPostTime = existingForPlatform.length > 0
        ? new Date(Math.max(...existingForPlatform.map(p => new Date(p.time).getTime())))
        : new Date();

      const startDate = new Date(lastPostTime);
      startDate.setDate(startDate.getDate() + 1);

      const slots = calculatePostingSlots(config.platform, config.cadence, startDate, Math.ceil(postsToGenerate / postsPerDay));

      for (let i = 0; i < postsToGenerate && i < slots.length; i++) {
        const post = await generatePostForSlot(
          brief,
          config,
          slots[i],
          [...currentQueue, ...newPosts],
          settings.autoMode
        );
        newPosts.push(post);
        logs.push(createLog(
          `[AutoEngine] Generated ${post.bucket} post for ${config.platform} at ${slots[i].toLocaleString()}`,
          'SUCCESS'
        ));
      }
    } catch (error: any) {
      logs.push(createLog(`[AutoEngine] Error generating for ${config.platform}: ${error.message}`, 'ERROR'));
    }
  }

  // Update last generation run
  settings.lastGenerationRun = new Date().toISOString();

  return { newPosts, logs, health };
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

export function getNextGenerationTime(lastRun: string): Date {
  const last = lastRun ? new Date(lastRun) : new Date(0);
  const next = new Date(last);
  next.setMinutes(next.getMinutes() + 5); // 5 minute intervals
  return next;
}

export function shouldRunGeneration(settings: AutomationSettings): boolean {
  if (!settings.autoMode) return false;

  const nextRun = getNextGenerationTime(settings.lastGenerationRun);
  return new Date() >= nextRun;
}
