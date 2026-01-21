# Threads & Reddit Integration Setup

## Environment Variables Required

Add these to your `.env` file:

```bash
# Threads OAuth
THREADS_CLIENT_ID=your_threads_client_id
THREADS_CLIENT_SECRET=your_threads_client_secret

# Reddit OAuth  
REDDIT_CLIENT_ID=your_reddit_client_id
REDDIT_CLIENT_SECRET=your_reddit_client_secret
```

## Supabase Edge Functions Setup

Deploy the new callback functions:

```bash
# Deploy Threads callback
supabase functions deploy threads-callback --no-verify-jwt

# Deploy Reddit callback  
supabase functions deploy reddit-callback --no-verify-jwt
```

Set the secrets:

```bash
supabase secrets set THREADS_CLIENT_ID=your_value
supabase secrets set THREADS_CLIENT_SECRET=your_value
supabase secrets set REDDIT_CLIENT_ID=your_value
supabase secrets set REDDIT_CLIENT_SECRET=your_value
```

## OAuth App Configuration

### Threads (Meta)
1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Create a new app → Select "Consumer" type
3. Add "Threads API" product
4. Under Threads API → Settings:
   - Add redirect URI: `http://localhost:3000` (dev) + your production URL
   - Note your Client ID and Client Secret
5. Required permissions: `threads_basic`, `threads_content_publish`

### Reddit
1. Go to [Reddit Apps](https://www.reddit.com/prefs/apps)
2. Click "Create App" or "Create Another App"
3. Select "web app" type
4. Set redirect URI: `http://localhost:3000` (dev) + your production URL
5. Note your Client ID (under the app name) and Client Secret
6. Required scopes: `submit`, `identity`

## Testing

1. Start the dev server: `npm run dev`
2. Go to Settings → OAuth Integrity Board
3. Click "CONNECT THREADS" or "CONNECT REDDIT"
4. Complete OAuth flow in popup
5. Verify connection shows as "SECURED"
