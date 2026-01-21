# UPDATED: Environment Variables Setup

Your `.env.local` should use the **same pattern as X** (no VITE_ prefix needed).

## Add to your .env.local:

```bash
# Reddit OAuth
REDDIT_CLIENT_ID=3W0PWEmrIn6sVBvZ0V1B5g
REDDIT_CLIENT_SECRET=ypUPA8x4XeiExwLabVHdGpZ0a5-o8w

# When you get Threads credentials:
# THREADS_CLIENT_ID=your_threads_client_id
# THREADS_CLIENT_SECRET=your_threads_client_secret
```

## After updating:

1. **Save the file**
2. **Restart your dev server**
3. **Try connecting Reddit** in Settings → OAuth Board

No VITE_ prefix needed - the vite.config.ts handles the mapping automatically (same as X).
