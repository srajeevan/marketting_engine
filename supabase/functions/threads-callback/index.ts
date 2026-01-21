import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const THREADS_CLIENT_ID = Deno.env.get('THREADS_CLIENT_ID')!
const THREADS_CLIENT_SECRET = Deno.env.get('THREADS_CLIENT_SECRET')!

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
    const tokenResponse = await fetch('https://graph.threads.net/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: THREADS_CLIENT_ID,
        client_secret: THREADS_CLIENT_SECRET,
        grant_type: 'authorization_code',
        redirect_uri: redirect_uri,
        code: code,
      }),
    })

    if (!tokenResponse.ok) {
      const error = await tokenResponse.json()
      console.error('[THREADS] Token exchange failed:', error)
      return new Response(
        JSON.stringify({ error: 'Token exchange failed', details: error }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const tokenData = await tokenResponse.json()
    
    // Get user info
    const userResponse = await fetch(
      `https://graph.threads.net/v1.0/me?fields=id,username&access_token=${tokenData.access_token}`
    )
    const userData = await userResponse.json()

    console.log('[THREADS] Successfully authenticated:', userData.username)

    // TODO: Store access_token securely in your database
    // For now, just confirm success

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Threads authentication successful',
        username: userData.username
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('[THREADS] Callback error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
