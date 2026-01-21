# 09 - Video Generation & Advanced Memes Research

## Objective
Expand the Personal Marketing Engine to generate video content (TikToks/Reels) and "Video Memes" at minimum cost, leveraging the existing Product DNA.

## The Cost/Quality Trade-off
There are two distinct approaches to "AI Video":

### 1. Generative AI (Sora, Runway, Kling, SVD)
- **Mechanism**: AI imagines pixels from scratch (Text-to-Video or Image-to-Video).
- **Pros**: Unique, high-end, "magical" results.
- **Cons**:
  - **Expensive**: ~$0.10 - $0.50 per generation.
  - **Slow**: Minutes to render.
  - **Unpredictable**: Formatting text often fails ("spaghetti fingers").
- **Best Use**: One-off "Hero" assets.

### 2. Programmatic Assembly (Shotstack, Creatomate)
- **Mechanism**: Code assembles existing assets (Stock video + Text Overlay + TTS Audio) into a template.
- **Pros**:
  - **Cheap**: ~$0.01 - $0.05 per render.
  - **Fast**: Seconds to render.
  - **Consistent**: Perfect branding and text legibility every time.
- **Cons**: Requires existing "stock" or "background" clips.
- **Best Use**: Daily content, "Quote" videos, Listicle videos (TikTok style).

## Proposed "Low-Cost" Stack

### Tier 1: Static Memes (Free)
- **Provider**: `memegen.link` (Open Source)
- **Cost**: $0
- **Status**: Ready to integrate.
- **Logic**: Maps `ProductBrief` pain points -> Meme Template (e.g., "Distracted Boyfriend") -> Output Image.

### Tier 2: Video Memes / Simple Reels (Low Cost)
- **Recommended Provider**: **Shotstack** or **Creatomate**
- **Strategy**: "Templated Automation"
- **Workflow**:
    1. Select a "Background Vibe" (e.g., Looping Synthwave Grid, Coding Terminal, POV Office).
    2. Overlay Gemini-generated "Hot Take" text.
    3. (Optional) overlay ElevenLabs TTS audio.
- **Estimated Cost**: Free tier (usually ~20 mins/month) -> ~$20-30/mo for scalable production.

### Tier 3: "Motion" Memes (Generative)
- **Provider**: **Replicate (Stable Video Diffusion)**
- **Workflow**:
    1. Generate Static Image (Gemini/Imagen/Midjourney).
    2. Pass to Replicate (img2video).
    3. Result: A 3-4 second moving clip.
- **Cost**: Per-second billing. Good for specific "Viral" attempts but expensive for daily volume.

## Recommendation for "Minimum Cost"
We should proceed with **Tier 2 (Programmatic Assembly)** using **Creatomate** or **Shotstack**.

**Why?**
- TikTok/Reels algorithms favor *consistency* and *readability* (text hooks) over pure AI hallucinations.
- We can create 5-10 "Brand Templates" (e.g., The "Hot Take" Template, The "How-To" Template).
- We can perform 100s of renders for the price of 10 Generative AI videos.

## Next Steps
1.  **Select API**: Creatomate is highly recommended for social-first templates (TikTok style).
2.  **Define Templates**: Create 3 core JSON templates (The Tweet, The List, The POV).
3.  **Integrate**: Connect to `automationEngine` to push Gemini scripts into these templates.
