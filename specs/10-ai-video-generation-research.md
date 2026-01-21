# 10 - AI Video Generation for Viral Marketing

## Objective
Generate 10-15 second AI videos to make products go viral. Focus on:
- UGC (User-Generated Content) style videos
- Talking head / testimonial videos  
- Product showcase slideshows
- Viral-ready short-form content

## Cost-Effective Solutions (Free → Paid Tiers)

### Tier 1: COMPLETELY FREE Options

#### 1. **SadTalker AI** (Open Source - Talking Heads)
- **What**: Animates static photos into talking avatars
- **Cost**: FREE (runs on Hugging Face Spaces or Google Colab)
- **API**: No official API, but can self-host
- **Use Case**: Create "customer testimonial" style videos from product screenshots
- **Integration**: Would require running locally or on Colab
- **Link**: https://sadtalkerai.com

#### 2. **CapCut AI Video Maker** (Free Tier)
- **What**: Text/image→video with templates and AI avatars
- **Cost**: FREE tier available
- **Features**: One-click text-to-video, auto scriptwriting, voiceovers
- **Viral Focus**: Built for TikTok/Reels optimization
- **Limitation**: May have watermarks on free tier
- **Link**: https://capcut.com

#### 3. **memegen.link** (Already Implemented ✓)
- Static memes → animated GIF support
- Could chain screenshots into simple animated sequences

---

### Tier 2: FREE TRIALS + Low-Cost APIs

#### 1. **AI Video API** ⭐ RECOMMENDED
- **What**: All-in-one API for Text→Video and Image→Video
- **Cost**: FREE credits to start, then pay-as-you-go
- **Pricing**: "3X cheaper than competitors"
- **Features**:
  - Text-to-Video generation
  - Image-to-Animated Video (up to 36 seconds)
  - 99.9% uptime stability
- **Integration**: Python/Node.js SDKs
- **Perfect For**: Automating product screenshot slideshows with narration
- **Link**: https://aivideoapi.com

#### 2. **Kling AI** ⭐ RECOMMENDED  
- **What**: Motion-controlled video generation
- **Cost**: "60% cheaper than leading platforms" + Free credits
- **Features**:
  - Image-to-Video with precise motion control
  - Reference motion transfer
  - API-first design for scale
- **Perfect For**: Animating product UI screenshots with realistic motion
- **Link**: https://kie.ai

#### 3. **Google Veo 3.1** (via Gemini API)
- **What**: High-fidelity video generation (up to 4K)
- **Cost**: FREE as part of Gemini API credits
- **Features**:
  - Text-to-Video
  - Image-to-Video with reference frames
  - Can specify first/last frame for controlled motion
- **Perfect For**: Premium quality product showcase videos
- **Already Have**: We already use Gemini! Easy integration
- **Link**: https://google.dev

#### 4. **HeyGen** (Free Trial)
- **What**: AI avatar videos (talking heads)
- **Cost**: FREE trial (10 credits/month), then $99/month for API
- **Features**:
  - UGC-style testimonial videos
  - Multilingual voice cloning
  - Custom AI avatars
- **Perfect For**: "Customer review" style videos
- **Link**: https://heygen.com

---

### Tier 3: Specialized Tools

#### **Replicate.com** (Pay-per-use)
- Run various AI video models via API
- Models: Stable Video Diffusion, Wan, etc.
- **Cost**: ~$0.02-0.10 per generation
- **Perfect For**: Experimenting with different AI models

---

## Recommended Stack for PME

### Phase 1: START FREE
**Use Google Veo 3.1 (Gemini API)**
- Already integrated
- FREE with Gemini credits
- workflow to create slideshow videos from product screenshots

### Phase 2: SCALE WITH LOW-COST APIs
**Primary: AI Video API**
- Text→Video for scripted ads
- Image→Video for screenshot animations
- Cost-effective at scale

**Secondary: Kling AI**
- For motion-controlled product demos
- When we need specific camera movements

### Phase 3: UGC LAYER (Optional)
**HeyGen for Testimonials**
- Once budget allows ($99/month)
- Create "talking customer" videos

---

## Implementation Approach

### Video Type 1: Product Screenshot Slideshow
**Tool**: Google Veo 3.1 or AI Video API
**Workflow**:
1. Gemini generates script from Product DNA
2. Take product screenshots (user uploads or scraped)
3. Send to Veo/AI Video API: screenshots + script
4. Output: 10-15sec slideshow with AI narration

### Video Type 2: Talking Head / UGC
**Tool**: SadTalker (free) or HeyGen (paid)
**Workflow**:
1. Gemini generates testimonial script
2. Use stock avatar photo OR custom avatar
3. Animate with SadTalker/HeyGen
4. Output: "Customer review" style video

### Video Type 3: Product Demo (Motion)
**Tool**: Kling AI
**Workflow**:
1. Start with product UI screenshot
2. Define motion (e.g., "pan right to show features")
3. Kling generates smooth camera movement
4. Output: Cinematic product showcase

---

## Cost Comparison (Monthly @ 100 videos)

| Tool | Cost | Per Video | Notes |
|------|------|-----------|-------|
| Veo 3.1 (Gemini) | $0 (included) | $0 | Best starting point |
| AI Video API | ~$10-20 | $0.10-0.20 | Most cost-effective paid |
| Kling AI | ~$15-25 | $0.15-0.25 | Premium motion control |
| HeyGen | $99 | $0.99 | Only for UGC/talking heads |
| Runway ML | $500+ | $5+ | ❌ Too expensive |

---

## Next Steps
1. ✅ Implement **Veo 3.1 integration** (already have Gemini)
2. Test with sample product screenshots
3. If volume scales, add **AI Video API** 
4. Reserve HeyGen for special "viral" attempts

**Priority**: Veo 3.1 is the winner—FREE and already integrated.
