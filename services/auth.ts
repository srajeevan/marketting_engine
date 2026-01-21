
import { Platform } from "../types";

/**
 * PRODUCTION OAUTH CONFIGURATION
 * Connected to your X Developer Portal and Supabase instance.
 */
const getRedirectUri = () => {
  return window.location.origin;
};

const X_CLIENT_ID = process.env.X_CLIENT_ID as string;
const THREADS_CLIENT_ID = process.env.THREADS_CLIENT_ID as string;
const REDDIT_CLIENT_ID = process.env.REDDIT_CLIENT_ID as string;
const SUPABASE_URL = process.env.SUPABASE_URL as string;
const SUPABASE_KEY = process.env.SUPABASE_KEY as string;

// Debug logging
console.log('[AUTH] Environment variables loaded:', {
  X_CLIENT_ID: X_CLIENT_ID ? '✓ Set' : '✗ Missing',
  THREADS_CLIENT_ID: THREADS_CLIENT_ID ? '✓ Set' : '✗ Missing',
  REDDIT_CLIENT_ID: REDDIT_CLIENT_ID ? '✓ Set' : '✗ Missing',
  REDDIT_VALUE: REDDIT_CLIENT_ID
});

const PLATFORM_CONFIGS: Record<Platform, { authUrl: string; scopes: string[]; clientId?: string }> = {
  'X': {
    authUrl: 'https://twitter.com/i/oauth2/authorize',
    clientId: X_CLIENT_ID,
    scopes: ['tweet.read', 'tweet.write', 'users.read', 'offline.access']
  },
  'LinkedIn': {
    authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
    scopes: ['w_member_social', 'r_liteprofile']
  },
  'Instagram': {
    authUrl: 'https://api.instagram.com/oauth/authorize',
    scopes: ['instagram_basic', 'instagram_content_publish']
  },
  'Threads': {
    authUrl: 'https://www.threads.net/oauth/authorize',
    clientId: THREADS_CLIENT_ID,
    scopes: ['threads_basic', 'threads_content_publish']
  },
  'TikTok': {
    authUrl: 'https://www.tiktok.com/auth/authorize/',
    scopes: ['video.upload', 'video.publish']
  },
  'Reddit': {
    authUrl: 'https://www.reddit.com/api/v1/authorize',
    clientId: REDDIT_CLIENT_ID,
    scopes: ['submit', 'identity']
  }
};

export const initiateHandshake = (platform: Platform) => {
  const config = PLATFORM_CONFIGS[platform];
  const state = Math.random().toString(36).substring(7);
  const codeVerifier = 'challenge'; // In a full PKCE implementation, generate this properly
  const redirectUri = getRedirectUri();

  localStorage.setItem(`oauth_state_${platform}`, state);
  localStorage.setItem(`oauth_code_verifier_${platform}`, codeVerifier);
  localStorage.setItem(`oauth_redirect_uri_${platform}`, redirectUri);

  if (platform === 'X') {
    const url = new URL(config.authUrl);
    url.searchParams.append('response_type', 'code');
    url.searchParams.append('client_id', config.clientId!);
    url.searchParams.append('redirect_uri', redirectUri);
    url.searchParams.append('scope', config.scopes.join(' '));
    url.searchParams.append('state', state);
    url.searchParams.append('code_challenge', codeVerifier);
    url.searchParams.append('code_challenge_method', 'plain');

    console.log(`[AUTH] Redirecting to X Protocol: ${url.toString()}`);
    window.location.href = url.toString();
  } else if (platform === 'Threads') {
    const url = new URL(config.authUrl);
    url.searchParams.append('client_id', config.clientId!);
    url.searchParams.append('redirect_uri', redirectUri);
    url.searchParams.append('scope', config.scopes.join(','));
    url.searchParams.append('response_type', 'code');
    url.searchParams.append('state', state);

    console.log(`[AUTH] Redirecting to Threads OAuth: ${url.toString()}`);
    window.location.href = url.toString();
  } else if (platform === 'Reddit') {
    const url = new URL(config.authUrl);
    url.searchParams.append('client_id', config.clientId!);
    url.searchParams.append('response_type', 'code');
    url.searchParams.append('state', state);
    url.searchParams.append('redirect_uri', redirectUri);
    url.searchParams.append('duration', 'permanent');
    url.searchParams.append('scope', config.scopes.join(' '));

    console.log(`[AUTH] Redirecting to Reddit OAuth: ${url.toString()}`);
    window.location.href = url.toString();
  } else {
    // For other platforms, we simulate the handshake for now
    console.log(`[AUTH] Handshake started for ${platform}. Awaiting developer keys for full integration.`);
  }
};

export const handleCallback = async (platform: Platform): Promise<boolean> => {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const state = params.get('state');
  const savedState = localStorage.getItem(`oauth_state_${platform}`);

  if (!code || state !== savedState) {
    console.log(`[AUTH] Invalid callback for ${platform}: missing code or state mismatch.`);
    return false;
  }

  console.log(`[AUTH] Authorization code received for ${platform}, exchanging for token...`);

  if (platform === 'X' || platform === 'Threads' || platform === 'Reddit') {
    try {
      const codeVerifier = localStorage.getItem(`oauth_code_verifier_${platform}`) || 'challenge';
      const redirectUri = localStorage.getItem(`oauth_redirect_uri_${platform}`) || window.location.origin;

      const endpointMap: Record<string, string> = {
        'X': 'x-callback',
        'Threads': 'threads-callback',
        'Reddit': 'reddit-callback'
      };

      const endpoint = endpointMap[platform];
      const response = await fetch(`${SUPABASE_URL}/functions/v1/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_KEY}`,
        },
        body: JSON.stringify({
          code,
          redirect_uri: redirectUri,
          ...(platform === 'X' && { code_verifier: codeVerifier }),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        console.error(`[AUTH] Token exchange failed for ${platform}:`, result);
        return false;
      }

      console.log(`[AUTH] Token exchange successful for ${platform}:`, result.message);

      // Clean up stored OAuth data
      localStorage.removeItem(`oauth_state_${platform}`);
      localStorage.removeItem(`oauth_code_verifier_${platform}`);
      localStorage.removeItem(`oauth_redirect_uri_${platform}`);

      return true;
    } catch (error) {
      console.error(`[AUTH] Error during token exchange for ${platform}:`, error);
      return false;
    }
  }

  return false;
};
