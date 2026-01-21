// X (Twitter) Post Handler
// Posts tweets using stored OAuth tokens with automatic refresh

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function refreshAccessToken(refreshToken: string, clientId: string, clientSecret: string) {
  const credentials = btoa(`${clientId}:${clientSecret}`);

  const response = await fetch("https://api.twitter.com/2/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "Authorization": `Basic ${credentials}`,
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Token refresh failed: ${JSON.stringify(error)}`);
  }

  return await response.json();
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { content, postId } = await req.json();

    if (!content) {
      return new Response(
        JSON.stringify({ error: "Content is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get stored token
    const { data: tokenData, error: tokenError } = await supabase
      .from("x_tokens")
      .select("*")
      .eq("id", "default")
      .single();

    if (tokenError || !tokenData) {
      return new Response(
        JSON.stringify({ error: "No X token found. Please connect your X account first." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let accessToken = tokenData.access_token;
    const expiresAt = new Date(tokenData.expires_at);
    const now = new Date();

    // Check if token is expired or about to expire (within 5 minutes)
    if (expiresAt.getTime() - now.getTime() < 5 * 60 * 1000) {
      console.log("Token expired or expiring soon, refreshing...");

      const clientId = Deno.env.get("X_CLIENT_ID")!;
      const clientSecret = Deno.env.get("X_CLIENT_SECRET")!;

      try {
        const newTokens = await refreshAccessToken(tokenData.refresh_token, clientId, clientSecret);

        // Update stored tokens
        await supabase
          .from("x_tokens")
          .update({
            access_token: newTokens.access_token,
            refresh_token: newTokens.refresh_token || tokenData.refresh_token,
            expires_at: new Date(Date.now() + newTokens.expires_in * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", "default");

        accessToken = newTokens.access_token;
        console.log("Token refreshed successfully");
      } catch (refreshError) {
        console.error("Token refresh failed:", refreshError);
        return new Response(
          JSON.stringify({ error: "Token expired and refresh failed. Please reconnect your X account." }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Post tweet using Twitter API v2
    const tweetResponse = await fetch("https://api.twitter.com/2/tweets", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        text: content,
      }),
    });

    const tweetData = await tweetResponse.json();

    if (!tweetResponse.ok) {
      console.error("Tweet post failed:", tweetData);
      return new Response(
        JSON.stringify({
          error: "Failed to post tweet",
          details: tweetData,
          postId
        }),
        { status: tweetResponse.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Tweet posted successfully",
        tweetId: tweetData.data?.id,
        postId,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in post-to-x:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
