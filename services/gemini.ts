
import { GoogleGenAI, Type } from "@google/genai";
import { ProductBrief, ContentPillar, Platform, ScheduledPost, ContentBucket, ContentFormat, NarrativeStyle } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const parseJson = (text: string) => {
  try {
    const cleaned = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("JSON Parse Error:", text);
    return null;
  }
};

// ============================================
// BUCKET-AWARE CONTENT GENERATION
// ============================================

// Content bucket prompts based on content_strategy.md
const BUCKET_PROMPTS: Record<ContentBucket, (brief: ProductBrief) => string> = {
  DEMAND_CAPTURE: (brief) => `
Create content that captures EXISTING demand - for people already searching for a solution.

Product: ${brief.name}
Value: ${brief.valueProp}
Pain Points: ${brief.painPoints.join(', ')}

Content types to consider:
- "How to do X" tutorial style
- "Best tool for X" comparison angle
- "Fix this annoying problem" walkthrough
- Results/case study format

Be genuinely helpful first. The value should be obvious without being salesy.
`,

  DEMAND_CREATION: (brief) => `
Create content that generates NEW desire - make people want something they didn't know they needed.

Product: ${brief.name}
Value: ${brief.valueProp}
Features: ${brief.features.join(', ')}

Content types to consider:
- Before/after transformation ("This took 40 min. Now it takes 40 sec.")
- "I built this because..." origin story angle
- Hot take on a common workflow problem
- Relatable pain-point observation that resonates

Be provocative and emotionally resonant. Create FOMO.
`,

  PROOF: (brief) => `
Create content that builds trust and credibility through evidence.

Product: ${brief.name}
Value: ${brief.valueProp}

Content types to consider:
- "Behind the scenes" build log (just shipped X, working on Y)
- Screen recording concept / demo walkthrough description
- User result or testimonial format
- "Why it's worth paying for" value breakdown

Be transparent and authentic. Show real progress and real results.
`,

  CONVERSION: (brief) => `
Create content that directly drives action and sales.

Product: ${brief.name}
Value: ${brief.valueProp}
URL: ${brief.url}

Content types to consider:
- Demo clip description with clear CTA
- "What you get in 10 seconds" landing page style
- Offer post (free trial, limited deal, early access)
- "Start here" onboarding teaser

Be direct. Include a clear, specific call-to-action. Create urgency.
`
};

// Format-specific instructions
const FORMAT_INSTRUCTIONS: Record<ContentFormat, string> = {
  THREAD: `Write as a Twitter thread:
- Start with a KILLER hook (first tweet determines if people read)
- 4-6 tweets total
- Each tweet under 280 characters
- End with a clear CTA
- No hashtags`,

  HOT_TAKE: `Write as a single provocative tweet:
- Under 280 characters
- Strong, potentially controversial opinion
- No hashtags
- Make people want to reply/quote tweet`,

  BUILD_LOG: `Write as a shipping update:
- "Just shipped..." or "Working on..." format
- Casual, authentic tone
- Show progress, not perfection
- Include one specific detail that proves it's real`,

  CASE_STUDY: `Write as a LinkedIn case study:
- Line-broken for readability
- Include specific numbers/metrics
- Story structure: problem -> solution -> result
- Professional but with personality`,

  UTILITY_POST: `Write for Reddit:
- Zero marketing hype
- Genuinely helpful and detailed
- Personal tone, first-person
- Acknowledge limitations honestly
- Soft CTA only if appropriate`,

  REEL: `Write as a short video script/caption:
- Hook in first 2 seconds
- Under 60 seconds total
- Visual storytelling focus
- Engaging caption for the post`,

  CAROUSEL: `Write as Instagram carousel content:
- 5-7 punchy slide headlines
- Each slide is one key point
- Swipe-worthy progression
- Supporting caption below`,

  MEME: `This is a Meme Request:
- CONTENT FORMAT: "Top Text: [X] | Bottom Text: [Y] | Visual Description: [Z]"
- Be funny, relatable, and use classic meme templates (e.g., Distracted Boyfriend, Drake, Galaxy Brain).`,

  IMAGE: `This is a Visual Asset Request:
- CONTENT FORMAT: "Visual Request: [Describe the screenshot/image needed]. Caption: [Write the social caption]"
- Example: "Visual Request: Screenshot of the new Dashboard features. Caption: Just shipped the new dashboard..."
- Focus on showing, not just telling.`
};

const NEGATIVE_CONSTRAINTS = `
NEGATIVE CONSTRAINTS (NEVER USE THESE WORDS or STYLES):
- "Mud", "Muddy" (describing colors or situations - STRICTLY FORBIDDEN)
- "Game-changer", "Revolutionary" (unless proven)
- "Unlock", "Unleash", "Elevate" (overused cliches)
- "Delve", "Dive deep", "Rich tapestry" (AI-isms)
- Passive voice
- Exclamation marks in body text (use sparingly)
`;

// Platform-specific system instructions
const PLATFORM_SYSTEM_INSTRUCTIONS: Record<Platform, string> = {
  'X': `You are an elite Twitter ghostwriter for indie hackers and developers.
Style: Punchy, no fluff, high signal. Never use hashtags. Hook hard in the first line.
Tone: Confident but not arrogant. Build-in-public energy.
Length: Keep it tight. Every word must earn its place.`,

  'LinkedIn': `You are a LinkedIn content strategist for SaaS founders.
Style: Line-broken for readability, professional but not boring, story-driven.
Tone: Thoughtful leader who shares real lessons. Avoid corporate speak.
Length: Can be longer, but every paragraph must add value.`,

  'Reddit': `You are helping a developer write an authentic Reddit post.
Style: Genuinely helpful, zero marketing speak, humble and honest.
Tone: Community member first, builder second. Never salesy.
Length: Be thorough if needed, but don't ramble.`,

  'Instagram': `You are an Instagram content creator for tech/startup audiences.
Style: Visual-first thinking, punchy captions, engagement-focused.
Tone: Approachable, energetic, relatable.
Length: Concise caption that complements the visual.`,

  'TikTok': `You are a TikTok creator for the tech/startup niche.
Style: Hook immediately, fast-paced, trend-aware.
Tone: Casual, entertaining, educational.
Length: Script for 15-60 second video.`,

  'Threads': `You are writing for Threads (Meta's Twitter competitor).
Style: Similar to Twitter but slightly more conversational.
Tone: Authentic, community-focused.
Length: Concise but can be slightly longer than Twitter.`
};

// Generate content for a specific bucket and format
export const generateBucketContent = async (
  brief: ProductBrief,
  platform: Platform,
  bucket: ContentBucket,
  format: ContentFormat
): Promise<{ content: string; bucket: ContentBucket; format: ContentFormat }> => {
  const bucketPrompt = BUCKET_PROMPTS[bucket](brief);
  const formatInstruction = FORMAT_INSTRUCTIONS[format];
  const platformInstruction = PLATFORM_SYSTEM_INSTRUCTIONS[platform];

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `${bucketPrompt}

FORMAT REQUIREMENTS:
${formatInstruction}

Generate ONE piece of content following these exact requirements.`,
    config: {
      systemInstruction: platformInstruction
    }
  });

  return {
    content: response.text || '',
    bucket,
    format
  };
};

export const extractProductIntel = async (source: string): Promise<{ brief: ProductBrief, citations: any[] }> => {
  const isUrl = source.startsWith('http');

  if (isUrl) {
    // Step 1: Fetch URL content using urlContext tool
    console.log('[Intel] Step 1: Fetching URL content via urlContext...');

    let pageContent = '';
    let citations: any[] = [];

    try {
      const fetchResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Visit this URL and extract ALL the text content from the landing page: ${source}

        Include:
        - Main headline and tagline
        - Product description
        - All feature descriptions
        - Any pricing or CTA text
        - Footer content about the product

        Return the raw extracted content.`,
        config: {
          tools: [{ urlContext: {} }]
        }
      });

      pageContent = fetchResponse.text || '';
      citations = fetchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

      console.log('[Intel] Step 1 complete. Extracted content length:', pageContent.length);
      console.log('[Intel] Page content preview:', pageContent.substring(0, 500));
    } catch (fetchError: any) {
      console.error('[Intel] urlContext failed:', fetchError.message);
      throw new Error(`URL fetch failed: ${fetchError.message}`);
    }

    if (!pageContent || pageContent.length < 50) {
      throw new Error('URL content extraction returned empty or insufficient content');
    }

    // Step 2: Structure the extracted content into our schema
    console.log('[Intel] Step 2: Structuring extracted content...');

    const structureResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Based on this landing page content, extract product information:

PAGE CONTENT:
${pageContent}

SOURCE URL: ${source}

Extract the product details based ONLY on what's in the page content above.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            url: { type: Type.STRING },
            valueProp: { type: Type.STRING },
            painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            personas: { type: Type.ARRAY, items: { type: Type.STRING } },
            features: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['name', 'valueProp', 'painPoints', 'personas', 'features']
        }
      }
    });

    console.log('[Intel] Step 2 complete. Response:', structureResponse.text);

    const brief = parseJson(structureResponse.text || '{}');
    if (!brief) {
      throw new Error('Failed to parse structured response');
    }

    return { brief, citations };
  }

  // Non-URL source: just analyze directly
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Analyze this product description: "${source}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          url: { type: Type.STRING },
          valueProp: { type: Type.STRING },
          painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          personas: { type: Type.ARRAY, items: { type: Type.STRING } },
          features: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['name', 'valueProp', 'painPoints', 'personas', 'features']
      }
    }
  });

  return {
    brief: parseJson(response.text || '{}'),
    citations: []
  };
};

export const generateStrategyPillars = async (brief: ProductBrief): Promise<ContentPillar[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Based on this VALIDATED DNA, create 3 marketing pillars. 
    Product: ${brief.name}
    Value: ${brief.valueProp}
    Features: ${brief.features.join(', ')}
    
    Ensure the angles are high-signal and provocative, designed for indie hacker audiences.
    CRITICAL: You MUST generate 3-5 specific 'angles' for EACH pillar. Do not return empty angle arrays.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            active: { type: Type.BOOLEAN },
            angles: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  text: { type: Type.STRING },
                  active: { type: Type.BOOLEAN },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
              }
            }
          }
        }
      }
    }
  });
  return parseJson(response.text || '[]') || [];
};

export const generateMarketingCopy = async (platform: Platform, brief: ProductBrief, angles: string[], customInstruction?: string): Promise<{ content: string, metadata: any }> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Write a ${platform} post for ${brief.name}. 
    CONTEXT: ${brief.valueProp}
    TOPICS: ${angles.join(', ')}
    INSTRUCTION: ${customInstruction || "Be authentic and avoid being salesy."}
    ${NEGATIVE_CONSTRAINTS}
    
    CRITICAL: You must return a JSON object containing the 'content' string and a 'metadata' object.
    
    METADATA REQUIREMENTS:
    - X: hashtags (3 items)
    - Reddit: subreddit (suggest 1), title (engaging), flair (optional)
    - LinkedIn: hashtags (3-5 items), mentions (suggest relevant handles if any), keywords (for SEO)
    - TikTok: hashtags (3-5 items), sound (suggest a trending sound type)
    - Instagram: hashtags (3-5 items)
    
    Return JSON format only.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          content: { type: Type.STRING },
          metadata: {
            type: Type.OBJECT,
            properties: {
              hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
              subreddit: { type: Type.STRING },
              title: { type: Type.STRING },
              mentions: { type: Type.ARRAY, items: { type: Type.STRING } },
              keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              sound: { type: Type.STRING },
              trendingSound: { type: Type.BOOLEAN },
              flair: { type: Type.STRING }
            }
          }
        },
        required: ['content']
      },
      systemInstruction: `You are an elite social media ghostwriter for developers.
      X: Short, no hashtags in main text (put in metadata), high hook.
      Reddit: Personal, humble-brag or pure utility, zero marketing fluff.
      LinkedIn: Line-broken narrative, professional but edgy.
      Instagram: Visual-heavy caption.`
    }
  });
  
  const result = parseJson(response.text || '{}');
  return {
    content: result.content || "",
    metadata: result.metadata || {}
  };
};

export const generateCampaignPosts = async (brief: ProductBrief, launchDate: string, days: number): Promise<Partial<ScheduledPost>[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Create a ${days}-day sequential marketing blitz for ${brief.name}. Final Launch: ${launchDate}.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            platform: { type: Type.STRING },
            content: { type: Type.STRING },
            dayOffset: { type: Type.NUMBER }
          }
        }
      }
    }
  });
  return parseJson(response.text || '[]');
};

export const generateMemeCaption = async (brief: ProductBrief, topic: string): Promise<{ top: string, bottom: string }> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a VIRAL meme caption for ${brief.name} about ${topic}.
    
    PRODUCT CONTEXT:
    ${brief.valueProp}
    
    AUDIENCE PAIN POINTS:
    ${brief.painPoints.join(', ')}
    
    INSTRUCTIONS:
    - Be witty, cynical, or "inside joke" style for the target audience.
    - Top text: Setup
    - Bottom text: Punchline
    - Return JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          top: { type: Type.STRING },
          bottom: { type: Type.STRING }
        },
        required: ['top', 'bottom']
      }
    }
  });
  return parseJson(response.text || '{"top": "", "bottom": ""}');
};

export const generateMemeConceptWithTemplate = async (brief: ProductBrief, templates: string[]): Promise<{ templateId: string, top: string, bottom: string }> => {
  const contextTemplates = templates.slice(0, 50).join(', '); // Passing too many might hit context window, pick top 50 popular ones

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a meme for this product: ${brief.name}
    
    PRODUCT CONTEXT:
    ${brief.valueProp}
    
    AVAILABLE TEMPLATE_IDS:
    ${contextTemplates}
    
    INSTRUCTIONS:
    1. Select the most relevant 'templateId' from the list above that fits the situation.
    2. Write a hilarious 'top' and 'bottom' caption for that specific template.
    3. Be specific to the product's niche (indie hacking / coding).
    
    Return JSON: { "templateId": "...", "top": "...", "bottom": "..." }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          templateId: { type: Type.STRING },
          top: { type: Type.STRING },
          bottom: { type: Type.STRING }
        },
        required: ['templateId', 'top', 'bottom']
      }
    }
  });
  return parseJson(response.text || '{"templateId": "doge", "top": "wow", "bottom": "such empty"}');
};


export const extractDNAFromText = async (rawText: string): Promise<ProductBrief> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Analyze this raw product content and extract a structured brief:
    
    RAW CONTENT:
    ${rawText.substring(0, 20000)} // Truncate to avoid token limits if massive
    
    Extract the key product DNA.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          url: { type: Type.STRING },
          valueProp: { type: Type.STRING },
          painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          personas: { type: Type.ARRAY, items: { type: Type.STRING } },
          features: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['name', 'valueProp', 'painPoints', 'personas', 'features']
      }
    }
  });

  const brief = parseJson(response.text || '{}');
  if (!brief) throw new Error("Failed to parse Product DNA");
  return brief;
};

export const generateStrategyFromDNA = async (brief: ProductBrief): Promise<ContentPillar[]> => {
  // Re-use existing pillar generation logic but strictly typed
  return generateStrategyPillars(brief);
};

export const generateCampaignSchedule = async (
  brief: ProductBrief, 
  pillars: ContentPillar[], 
  days: number,
  postsPerDay: number = 2,
  assets: any[] = [],
  narrativeStyle: NarrativeStyle = 'PHILOSOPHER'
): Promise<ScheduledPost[]> => {
  const activePillars = (pillars || []).filter(p => p.active);
  const pillarsContext = activePillars.map(p => `${p.name}: ${p.description} (Angles: ${(p.angles || []).map(a => a.text).join(', ')})`).join('\n');
  
  const assetContext = assets.length > 0 
    ? `AVAILABLE MEDIA ASSETS:\n${assets.map(a => `- [${a.type}] ${a.description} (URL: ${a.url})`).join('\n')}`
    : "NO MEDIA ASSETS AVAILABLE. Use [VISUAL_REQUEST] if needed.";

  // NARRATIVE STYLE INJECTION
  const styleInstruction = narrativeStyle === 'BUILDER' 
    ? `
    CRITICAL NARRATIVE STYLE: 'BUILDER'
    - You are the FOUNDER / MAKER.
    - FORBIDDEN: Generic advice, "Inspiration is...", "Success requires...".
    - MANDATORY: Use first-person framing ("I built...", "We designed...", "My tool...").
    - Connect every 'Demand Creation' post to the ORIGIN STORY of the product.
    - Tone: Transparent, Technical, Direct.
    - MANDATORY HASHTAG: You MUST include '#BuildInPublic' in the metadata.hashtags array for every post.
    ` 
    : `
    CRITICAL NARRATIVE STYLE: 'PHILOSOPHER'
    - You are a THOUGHT LEADER.
    - Focus on high-level concepts and mental models.
    - Tone: Measured, Wise, Abstract.
    `;

  // Inject strategy context from BUCKET_PROMPTS and PLATFORM_SYSTEM_INSTRUCTIONS
  // We extract the core logic from the existing prompt maps to ensure consistency
  
  const strategyContext = `
  CONTENT BUCKETS (Must vary these):
  - DEMAND_CAPTURE: Tutorials, "How to", Comparisons. (Helpful, non-salesy)
  - DEMAND_CREATION: Transformations, Origin Stories, Hot Takes. (Provocative, FOMO)
  - PROOF: Build logs, Results, "Behind the scenes". (Transparent, credible)
  - CONVERSION: Offers, Demos, Time-limited deals. (Direct, urgent)

  PLATFORM STYLES:
  - X: Punchy, no hashtags, high hook. Build-in-public energy.
  - LinkedIn: Professional, story-driven, formatting matters.
  - Reddit: Authentic, helpful, humble. NO MARKETING FLUFF.
  `;

  /* 
   * PHASING STRATEGY
   * We divide the campaign into 3 distinct phases to create narrative momentum.
   */
  let scheduleInstructions = "";
  
  if (days <= 7) {
    scheduleInstructions = `
    PHASE 1 (Days 0-2): WARMUP. Tease the problem. "Something is coming." (Bucket: DEMAND_CREATION)
    PHASE 2 (Days 3-5): EDUCATION. Reveal the solution. How it works. (Bucket: DEMAND_CAPTURE)
    PHASE 3 (Days 6-${days-1}): LAUNCH. "It's live." Offers and Call to Action. (Bucket: CONVERSION)
    `;
  } else if (days <= 15) {
    scheduleInstructions = `
    PHASE 1 (Days 0-3): SIGNAL. High-level problem awareness. Memes & Hot Takes. (Bucket: DEMAND_CREATION)
    PHASE 2 (Days 4-10): PROOF. Build-in-public, demos, "behind the scenes". (Bucket: PROOF)
    PHASE 3 (Days 11-${days-1}): CLOSING. Launch countdown, user results, final offer. (Bucket: CONVERSION)
    `;
  } else {
    scheduleInstructions = `
    PHASE 1 (Week 1): AUTHORITY. Establish the problem space. Educational threads. No selling.
    PHASE 2 (Week 2): TRUST. Build logs, origin stories, "why I built this".
    PHASE 3 (Week 3): DESIRE. Specific feature deep-dives, comparison (Us vs Them).
    PHASE 4 (Week 4): LAUNCH. Hard conversion. Scarcity, offers, "Join now".
    `;
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash', 
    contents: `You are the Campaign Architect. Create a ${days}-day content schedule for "${brief.name}".
    
    PRODUCT CONTEXT:
    ${brief.valueProp}
    
    STRATEGIC PILLARS:
    ${pillarsContext}
    
    ${assetContext}

    STRATEGY & STYLE GUIDE:
    ${strategyContext}
    
    ${styleInstruction}

    ${NEGATIVE_CONSTRAINTS}

    CRITICAL - FOLLOW THIS SCHEDULE PHASE BY PHASE:
    ${scheduleInstructions}
    
    REQUIREMENTS:
    - Generate multipile posts per day. Frequency: ${postsPerDay} POSTS PER DAY.
    - Total Posts: ${days * postsPerDay}
    - START DATE: TODAY (Day Offset 0).
    - STRICTLY ADHERE to the Phase themes above.
    - GENERATE CONTENT ONLY FOR PLATFORM: X (Twitter). Do not use other platforms.
    - Use the Pillars to ensure strategic alignment.
    - Vary the formats (Thread, Hot Take, MEME, IMAGE).
    - ~30% of posts should be VISUALS (MEMES or IMAGES).
    
    - ASSET USAGE RULES (CRITICAL):
      1. IF 'AVAILABLE MEDIA ASSETS' ARE PROVIDED: Use them for 'PROOF' and 'CONVERSION' posts.
      2. **VARIETY IS KEY**: Do NOT use the same asset image more than once per week if possible.
      3. **BALANCE**: if you run out of unique assets, switch to 'MEME' format or 'Visual Request' to keep the feed fresh. Do NOT repeat the same image 3 times in a row.
      4. If you select an asset, put its EXACT URL in 'metadata.selectedAssetUrl'.
      5. DO NOT create a 'visualRequest' if a relevant asset is available and hasn't been used recently.
      
    - URL & LINKING RULES (CRITICAL):
      1. 'CONVERSION' posts MUST include the link "${brief.url}".
      2. 'PROOF' posts SHOULD include the link "${brief.url}" at the end (e.g. "Try it: [URL]").
      3. At least 1 post every 2 days must include the URL.

    - SPECIAL INSTRUCTION FOR 'MEME' FORMAT:
      - The 'content' field MUST be a JSON string like: {"templateId": "drake", "top": "Old way", "bottom": "New way", "caption": "Classic."}
      - Available Templates: drake, disastergirl, distracted, fine, success, rollsafe, bad, wonka.

    - INCLUDE PLATFORM METADATA:
      - X: Include 3-5 relevant hashtags in 'metadata.hashtags' (e.g. #BuildInPublic, #SaaS, #IndieHackers).
    - Return a valid JSON array.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            dayOffset: { type: Type.INTEGER, description: "0 for Today, 1 for Tomorrow, etc." },
            platform: { type: Type.STRING, enum: ['X'] },
            content: { type: Type.STRING },
            bucket: { type: Type.STRING, enum: ['DEMAND_CAPTURE', 'DEMAND_CREATION', 'PROOF', 'CONVERSION'] },
            format: { type: Type.STRING },
            metadata: {
              type: Type.OBJECT,
              properties: {
                hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                subreddit: { type: Type.STRING },
                title: { type: Type.STRING },
                mentions: { type: Type.ARRAY, items: { type: Type.STRING } },
                keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                sound: { type: Type.STRING },
                trendingSound: { type: Type.BOOLEAN },
                selectedAssetUrl: { type: Type.STRING },
                visualRequest: { type: Type.STRING }
              }
            }
          },
          required: ['dayOffset', 'platform', 'content', 'bucket', 'format']
        }
      }
    }
  });

  const rawPosts = parseJson(response.text || '[]');
  
  if (!Array.isArray(rawPosts)) {
    console.warn("generateCampaignSchedule: AI returned invalid non-array structure", rawPosts);
    return [];
  }

  // Hydrate into full ScheduledPost objects
  // 1. Sort by dayOffset to process sequentially
  const sortedRaw = rawPosts.sort((a: any, b: any) => a.dayOffset - b.dayOffset);
  
  // 2. Determine optimal time slots based on Frequency (Cadence)
  let timeSlots: {h: number, m: number}[] = [];
  
  if (postsPerDay <= 1) {
     timeSlots = [{ h: 10, m: 0 }]; // Single high-impact slot
  } else if (postsPerDay === 2) {
     timeSlots = [{ h: 9, m: 30 }, { h: 17, m: 30 }]; // Start & End of work day
  } else if (postsPerDay === 3) {
     timeSlots = [{ h: 9, m: 0 }, { h: 13, m: 0 }, { h: 17, m: 30 }]; // Morning, Lunch, Evening
  } else {
     // High frequency / Blitz mode
     timeSlots = [{ h: 9, m: 0 }, { h: 12, m: 0 }, { h: 15, m: 0 }, { h: 18, m: 0 }, { h: 21, m: 0 }];
  }
  
  const postsCountForDay: Record<number, number> = {};
  const today = new Date();
  
  // Track the last scheduled time to ensure sequence
  let lastScheduledTime: Date = new Date(); 

  return sortedRaw.map((p: any) => {
    const dayIdx = p.dayOffset;
    if (postsCountForDay[dayIdx] === undefined) postsCountForDay[dayIdx] = 0;
    
    // Cycle through slots based on count
    let slotIndex = postsCountForDay[dayIdx] % timeSlots.length;
    postsCountForDay[dayIdx]++; 

    let slot = timeSlots[slotIndex];
    
    let targetDate = new Date();
    targetDate.setDate(today.getDate() + dayIdx);
    targetDate.setHours(slot.h, slot.m, 0, 0);

    // CRITICAL: Prevent Past Scheduling
    // If exact target is in the past, or if it's earlier than the previous post we just scheduled (to maintain order)
    if (targetDate <= today || targetDate <= lastScheduledTime) {
        // Find the next available slot in our list that is valid
        let foundValidSlot = false;
        
        // Try remaining slots for this day first
        for (let i = slotIndex + 1; i < timeSlots.length; i++) {
            const nextSlot = timeSlots[i];
            const nextDate = new Date(targetDate);
            nextDate.setHours(nextSlot.h, nextSlot.m, 0, 0);
            
            if (nextDate > today && nextDate > lastScheduledTime) {
                targetDate = nextDate;
                foundValidSlot = true;
                break;
            }
        }

        // If no slots left today, push to tomorrow's first slot
        if (!foundValidSlot) {
             const nextDay = new Date(today);
             // If dayIdx was 0, we move to 1. If it was already tomorrow, we move to day after.
             // We map relative to the *original* target date base to ensure we just bump by 1 day from there
             nextDay.setDate(targetDate.getDate() + 1);
             nextDay.setHours(timeSlots[0].h, timeSlots[0].m, 0, 0);
             targetDate = nextDay;
        }
    }

    lastScheduledTime = targetDate;

    return {
      id: `auto_camp_${Math.random().toString(36).substr(2, 9)}`,
      platform: p.platform as any,
      content: p.content,
      time: targetDate.toISOString(),
      status: 'DRAFT',
      bucket: p.bucket as any,
      format: p.format as any,
      metadata: p.metadata,
      isAutoGenerated: true,
      isCampaign: true,
      generatedAt: new Date().toISOString()
    };
  });
};

export const generateMemeImage = async (prompt: string): Promise<string | undefined> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image', // Updated model name
    contents: { parts: [{ text: `A futuristic neon illustration: ${prompt}.` }] },
    // @ts-ignore - types might be outdated for image generation config
    generationConfig: { 
       responseMimeType: "image/png"
    }
  });
  
  // Clean handling of image response depending on SDK version
  // For now returning undefined as placeholder until standardized
  return undefined; 
};

