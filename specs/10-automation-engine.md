# 10 - Automation Engine (The "Heartbeat")

## Technical Workflow: Autonomous Cycle

### 1. The Heartbeat (Dispatch Monitor)
- **Frequency**: Every 60 seconds (Cron: `* * * * *`).
- **Selection Algorithm**:
  ```sql
  SELECT * FROM content_queue 
  WHERE status = 'READY' 
  AND scheduled_at <= NOW()
  AND platform NOT IN ('Reddit') -- Safety check for Ghost Mode
  LIMIT 5;
  ```
- **Lifecycle Update**: Node enters `PENDING` state during transmission to prevent double-posting.

### 2. Auto-Meme Synthesis (Autonomous Top-up)
- **Frequency**: Every 24 hours (Cron: `0 0 * * *`).
- **Logic**: 
  - Scan the next 7 days in `content_queue`.
  - If days with 0 content exist, trigger `Gemini-3-Flash`.
  - Prompt: "Based on Product DNA, generate 3 high-signal memes for the missing dates."
  - Call `memegen.link` and inject as `DRAFT`.

### 3. Auto-Campaign Renewal
- **Trigger**: When current campaign ends.
- **Logic**: Automatically generates a "Maintenance Campaign" (2 posts/week) to keep the account "Alive" without a full launch blitz.

### 4. Video Synthesis (Post-MVP)
- **Integration**: Use **Veo-3.1** to turn "Feature Lists" into 10s vertical clips for TikTok/Reels automation.
