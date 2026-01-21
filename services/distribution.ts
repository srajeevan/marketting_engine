
import { ScheduledPost } from "../types";

const SUPABASE_URL = process.env.SUPABASE_URL as string;
const SUPABASE_KEY = process.env.SUPABASE_KEY as string;

/**
 * PRODUCTION DISPATCHER
 * Routes posts through Supabase Edge Functions for secure API access.
 */
export const dispatchPostToPlatform = async (post: ScheduledPost): Promise<{ success: boolean; log: string }> => {
  const platform = post.platform;
  
  try {
    switch (platform) {
      case 'X':
        return await dispatchToX(post);
      case 'LinkedIn':
        return await dispatchToLinkedIn(post);
      case 'Instagram':
        return await dispatchToInstagram(post);
      case 'Reddit':
        return { success: false, log: "Reddit Ghost Protocol: Manual posting required to prevent bans." };
      default:
        return { success: false, log: `Platform ${platform} not yet configured for auto-dispatch.` };
    }
  } catch (error: any) {
    return { success: false, log: `API ERROR: ${error.message}` };
  }
};

async function dispatchToX(post: ScheduledPost) {
  // Route through Supabase Edge Function to keep secrets secure
  const res = await fetch(`${SUPABASE_URL}/functions/v1/post-to-x`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SUPABASE_KEY}`,
    },
    body: JSON.stringify({
      content: post.content,
      postId: post.id,
    }),
  });

  const result = await res.json();

  if (!res.ok) {
    let errorMsg = result.error || 'Unknown error';
    
    // Extract meaningful details from Twitter/X API response
    if (result.details) {
      if (result.details.detail) {
        errorMsg += ` - ${result.details.detail}`;
      } else if (result.details.errors && Array.isArray(result.details.errors)) {
        const reasons = result.details.errors.map((e: any) => e.message).join(', ');
        errorMsg += ` - ${reasons}`;
      } else if (result.details.title) {
        errorMsg += ` - ${result.details.title}`;
      } else {
        errorMsg += ` - ${JSON.stringify(result.details)}`;
      }
    }
    
    console.error("X Dispatch Error Full Details:", result);
    return { success: false, log: `X Error: ${errorMsg}` };
  }

  return {
    success: true,
    log: result.tweetId ? `Tweet dispatched (ID: ${result.tweetId})` : 'Tweet dispatched.'
  };
}

async function dispatchToLinkedIn(post: ScheduledPost) {
  // LinkedIn UGC Post API
  const res = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      author: "urn:li:person:YOUR_URN",
      lifecycleState: "PUBLISHED",
      specificContent: {
        "com.linkedin.ugc.ShareContent": {
          shareCommentary: { text: post.content },
          shareMediaCategory: post.imageUrl ? "IMAGE" : "NONE"
        }
      },
      visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" }
    })
  });
  return { success: res.ok, log: res.ok ? "LinkedIn post live." : "LinkedIn API failure." };
}

async function dispatchToInstagram(post: ScheduledPost) {
  if (!post.imageUrl) return { success: false, log: "Instagram requires media." };
  // Meta Graph API involves container creation -> publish
  return { success: true, log: "Instagram Container Created (Simulation)." };
}
