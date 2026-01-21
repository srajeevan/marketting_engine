# 12 - Platform-Specific Content Requirements

## Overview
Each social platform has unique requirements for optimal content performance. This document outlines what metadata and formatting is needed for each platform.

---

## X (Twitter)

### Hashtags
- **Optimal Count**: 3 hashtags per post
- **Why**: Balances discoverability with readability
- **Best Practices**:
  - Keep them relevant and concise
  - Use CamelCase for readability (#DigitalMarketing)
  - Mix trending + niche hashtags
  - Avoid "hashtag stuffing" (looks spammy)

### Character Limit
- 280 characters (including hashtags and URLs)

### Required Metadata
```typescript
{
  content: string;
  hashtags: string[];  // 3 recommended
  mentions?: string[]; // Optional @mentions
}
```

---

## Reddit

### Subreddit Selection ⭐ CRITICAL
- **Required**: Must specify target subreddit(s)
- **Best Practices**:
  - Research subreddit rules BEFORE posting
  - Avoid overt self-promotion (90% value, 10% promotion rule)
  - Start with 5-15 closely related subreddits
  - Map subreddits by user intent (high/mid/low)

### Content Strategy
- **Prioritize value** over promotion
- **Build karma** before brand mentions
- **Flair**: Use appropriate post flair if required
- **Title**: Clear, compelling titles are critical

### Required Metadata
```typescript
{
  content: string;
  subreddit: string;     // e.g., "r/SaaS"
  title: string;         // Reddit requires titles
  flair?: string;        // If subreddit requires it
  link?: string;         // For link posts
}
```

### Subreddit Discovery Tools
- Google: "[topic] + Reddit"
- Reddit search + suggested subreddits
- Tools: GummySearch, Nicheprowler
- Map by intent: r/ProductManagement (high), r/startups (mid), r/technology (low)

---

## LinkedIn

### Hashtags
- **Optimal Count**: 3-5 hashtags per post
- **Placement**: End of caption for readability
- **Mix**: Combine broad (#Marketing) + niche (#AIInnovation)
- **2024 Update**: LinkedIn now emphasizes SEO/keywords alongside hashtags

### Mentions
- **Optimal Count**: <5 mentions per post
- **Best Practice**: Only mention relevant people/companies
- **Format**: @PersonName or @CompanyPage

### Required Metadata
```typescript
{
  content: string;
  hashtags: string[];    // 3-5 recommended
  mentions?: string[];   // <5 recommended
  keywords?: string[];   // For SEO optimization
}
```

---

## Threads (Meta)

### Character Limit
- 500 characters per post
- Can attach up to 10,000 characters as "Text Attachments"

### Hashtags
- **Limitation**: Only 1 hashtag per post (as of 2024)
- **Status**: Hashtags are "not clickable yet" on Threads
- **Recommendation**: Use sparingly, focus on content quality

### Media
- Up to 10 images/videos per post
- Video max: 5 minutes
- Image resolution: 1080 x 1440 (3:4 ratio)

### Required Metadata
```typescript
{
  content: string;       // Max 500 chars
  hashtag?: string;      // Single hashtag only
  media?: string[];      // Up to 10 items
}
```

---

## Instagram

### Hashtags
- **Platform Limit**: Up to 30 hashtags
- **Recommended**: 3-5 hashtags (Instagram's own recommendation)
- **High Engagement**: Posts with 4 hashtags OR 11+ hashtags
- **Function**: Acts as social SEO for discoverability

### Required Metadata
```typescript
{
  content: string;
  hashtags: string[];    // 3-30, recommend 3-5
  mentions?: string[];
  location?: string;     // Optional location tag
}
```

---

## TikTok

### Hashtags
- **Optimal Count**: 3-5 hashtags
- **Character Limit**: Up to 100 characters for all hashtags
- **Strategy**:
  - Mix popular + niche hashtags
  - Use #fyp (For You Page) for discovery
  - Include trending hashtags when relevant
  - Create branded hashtags for campaigns

### Sounds/Music ⭐ CRITICAL
- **Business Accounts**: MUST use Commercial Music Library (CML)
- **Personal Accounts**: Can use standard TikTok sound library
- **Copyright**: Using non-CML sounds for commercial = copyright infringement
- **Access**: "Add Sound" → "Commercial Sounds"

### Video Requirements
- **Aspect Ratio**: 9:16 (vertical)
- **Resolution**: 1080 x 1920 pixels
- **Length**: 15 seconds - 10 minutes
- **Format**: MP4 or MOV
- **Frame Rate**: 30 fps (60 fps for fast content)

### Required Metadata
```typescript
{
  content: string;
  hashtags: string[];       // 3-5 recommended
  sound?: string;           // Sound ID from CML
  trendingSound?: boolean;  // Flag if using trending sound
  videoUrl: string;         // Required for TikTok
}
```

---

## Implementation Priority

### Phase 1: Essential Metadata (Immediate)
1. **X**: Add hashtag generation (3 hashtags)
2. **Reddit**: Add subreddit selector + title field
3. **LinkedIn**: Add hashtag generation (3-5 hashtags)

### Phase 2: Advanced Features
1. **Reddit**: Subreddit discovery/search tool
2. **LinkedIn**: Mention suggestions
3. **TikTok**: Commercial sound library integration
4. **All Platforms**: Trending hashtag suggestions

### Phase 3: AI Enhancements
1. Auto-suggest relevant subreddits based on content
2. Auto-generate platform-optimized hashtags
3. Trending topic integration
4. A/B testing for hashtag performance

---

## Database Schema Updates

Add platform-specific metadata to `content_queue` table:

```sql
ALTER TABLE content_queue ADD COLUMN metadata JSONB;

-- Example metadata structure:
{
  "hashtags": ["#SaaS", "#ProductManagement"],
  "subreddit": "r/SaaS",
  "title": "How we reduced churn by 40%",
  "mentions": ["@elonmusk"],
  "sound_id": "tiktok_sound_12345",
  "flair": "Success Story"
}
```

---

## UI/UX Requirements

### Campaign Generator
- Show platform-specific fields based on selected platform
- **X**: Hashtag input (3 hashtags)
- **Reddit**: Subreddit dropdown + title field
- **LinkedIn**: Hashtag input (3-5) + mention suggestions
- **TikTok**: Sound selector + hashtag input

### Queue View
- Display platform-specific metadata in post cards
- Show subreddit for Reddit posts
- Show hashtags for all platforms
- Validate metadata before scheduling

---

## Gemini Prompt Updates

Update content generation prompts to include:

```
For X (Twitter):
- Generate 3 relevant, trending hashtags
- Keep total length under 280 characters

For Reddit:
- Suggest 3-5 relevant subreddits
- Create an engaging title (not clickbait)
- Focus on value-first content

For LinkedIn:
- Generate 3-5 professional hashtags
- Suggest relevant people/companies to mention
- Include SEO keywords

For TikTok:
- Generate 3-5 trending hashtags
- Suggest trending sounds from CML
- Optimize for 15-60 second format
```

---

## Next Steps

1. Update `types.ts` to include platform-specific metadata
2. Create UI components for platform-specific inputs
3. Update Gemini prompts to generate metadata
4. Add validation for platform requirements
5. Create subreddit discovery tool for Reddit
6. Integrate TikTok Commercial Music Library API
