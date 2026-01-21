import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const REDDIT_CLIENT_ID = Deno.env.get('REDDIT_CLIENT_ID')!
const REDDIT_CLIENT_SECRET = Deno.env.get('REDDIT_CLIENT_SECRET')!

serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  }

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { query } = await req.json()

    if (!query) {
      return new Response(
        JSON.stringify({ error: 'Query parameter is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // 1. Get Application-Only Access Token
    const credentials = btoa(`${REDDIT_CLIENT_ID}:${REDDIT_CLIENT_SECRET}`)
    const tokenResponse = await fetch('https://www.reddit.com/api/v1/access_token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'PersonalMarketingEngine/1.0',
      },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
      }),
    })

    if (!tokenResponse.ok) {
        const err = await tokenResponse.text();
        console.error("Reddit Token Failed:", err);
        throw new Error('Failed to obtain Reddit access token');
    }

    const tokenData = await tokenResponse.json()
    const accessToken = tokenData.access_token

    // 2. Search Subreddits
    const searchResponse = await fetch(`https://oauth.reddit.com/subreddits/search?q=${encodeURIComponent(query)}&limit=10&sort=relevance`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'User-Agent': 'PersonalMarketingEngine/1.0',
      },
    })

    if (!searchResponse.ok) {
        const err = await searchResponse.text();
        console.error("Reddit Search Failed:", err);
        throw new Error('Failed to fetch from Reddit Search API');
    }

    const searchData = await searchResponse.json()
    
    // 3. Transform Data
    const results = searchData.data.children.map((child: any) => ({
        name: child.data.display_name_prefixed, // e.g., r/marketing
        title: child.data.title,
        subscribers: child.data.subscribers,
        description: child.data.public_description,
        icon: child.data.icon_img || child.data.community_icon || ''
    }));

    return new Response(
      JSON.stringify({ results }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('[REDDIT_SEARCH] Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
