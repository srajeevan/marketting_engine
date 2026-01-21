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
    const { code, redirect_uri } = await req.json()

    // Exchange authorization code for access token
    const credentials = btoa(`${REDDIT_CLIENT_ID}:${REDDIT_CLIENT_SECRET}`)
    const tokenResponse = await fetch('https://www.reddit.com/api/v1/access_token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: redirect_uri,
      }),
    })

    if (!tokenResponse.ok) {
      const error = await tokenResponse.json()
      console.error('[REDDIT] Token exchange failed:', error)
      return new Response(
        JSON.stringify({ error: 'Token exchange failed', details: error }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const tokenData = await tokenResponse.json()
    
    // Get user info
    const userResponse = await fetch('https://oauth.reddit.com/api/v1/me', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
        'User-Agent': 'PersonalMarketingEngine/1.0',
      },
    })
    const userData = await userResponse.json()

    console.log('[REDDIT] Successfully authenticated:', userData.name)

    // TODO: Store access_token securely in your database
    // For now, just confirm success

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Reddit authentication successful',
        username: userData.name
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('[REDDIT] Callback error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
