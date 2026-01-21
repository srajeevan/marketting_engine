# 02 - Data Architecture

## State Lifecycle
The engine is a purely client-side application. Persistence is managed via `localStorage` with a hydration layer in `App.tsx`.

### Persistence Keys
- `pme_brief`: The "Product DNA" object.
- `pme_pillars`: The strategy configuration (active/inactive clusters).
- `pme_queue`: The chronologically sorted array of all scheduled and sent posts.
- `pme_api_status`: Boolean/String indicating if platform credentials are valid.

## Core Models (Interfaces)

### ProductBrief (The "DNA")
```typescript
interface ProductBrief {
  name: string;      // Product Name
  url: string;       // Primary Source URL
  valueProp: string; // The "One Liner"
  painPoints: string[]; // List of problems solved
  personas: string[];   // Target audience profiles
  features: string[];   // Core feature list
}
```

### ScheduledPost (The "Node")
```typescript
interface ScheduledPost {
  id: string;        // Unique identifier (node_id)
  platform: Platform; // X | Reddit | LinkedIn | Threads
  content: string;    // Markdown/Text content
  time: string;       // ISO Timestamp for deployment
  status: Status;     // DRAFT | READY | SENT | PENDING_APPROVAL
  imageUrl?: string;  // Optional meme/synthetic asset
  isCampaign?: boolean; // If generated via War Room protocol
}
```

## Sync Rules
1. **Extraction Sync**: When Product DNA is extracted, Strategy Pillars must be re-generated to align with the new DNA.
2. **Vibe Sync**: When switching platforms in the Composer, content must be re-passed to the "Vibe Engine" for re-formatting.