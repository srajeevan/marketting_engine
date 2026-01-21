# 03 - AI Intelligence Layer

## Engine Configuration
- **Model (Text)**: `gemini-3-flash-preview` - Optimized for high-speed JSON generation and copy iteration.
- **Model (Image)**: `gemini-2.5-flash-image` - Used for "Synthetic Mode" in Meme Factory.

## Operational Nodes

### 1. DNA Extractor (Intel Node)
- **Input**: Raw text or URL.
- **Tooling**: `googleSearch` tool for real-time verification of URLs.
- **Output**: Structured JSON following the `ProductBrief` schema.
- **System Prompt**: "You are a senior product analyst. Extract features and pain points with zero fluff."

### 2. Vibe-Sync Engine (Composer Node)
- **Logic**: Per-platform formatting rules.
  - **X**: Max 280 chars, focus on "Hooks" and "The Thread."
  - **Reddit**: Self-deprecating, utility-heavy, zero marketing hype.
  - **LinkedIn**: Narrative-driven, use of line breaks for readability, "professional journey" tone.
  - **Threads**: Conversational, community-focused, question-based.

### 3. Campaign Narrative Generator (War Room)
- **Phases**:
  - **Warmup (1-5d)**: Curiosity gaps, "working on something" updates.
  - **Intel (6-10d)**: High-value feature deep dives.
  - **Blitz (Launch Day)**: High-intensity CTAs and Product Hunt links.

### 4. Meme Synthesis
- **Input**: Product name + specific topic (e.g. "JavaScript fatigue").
- **Output**: JSON containing `top` and `bottom` captions for `memegen.link`.