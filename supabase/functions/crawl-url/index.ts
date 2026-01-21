// URL Crawler Function
// Fetches and parses a webpage to return clean test for Product DNA extraction

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// Use a robust ESM import for Cheerio
import { load } from "https://esm.sh/cheerio@1.0.0-rc.12";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight - return 200 explicitly
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();

    if (!url) {
      return new Response(
        JSON.stringify({ error: "URL is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`[Crawler] Fetching ${url}...`);

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.status} ${response.statusText}`);
    }

    const html = await response.text();
    // Use the named export 'load'
    const $ = load(html);

    // Remove script, style, and other non-content elements
    $('script').remove();
    $('style').remove();
    $('iframe').remove();
    $('noscript').remove();
    $('nav').remove();
    $('footer').remove(); // Often contains irrelevant links

    const title = $('title').text().trim();
    const description = $('meta[name="description"]').attr('content')?.trim() || 
                        $('meta[property="og:description"]').attr('content')?.trim() || "";
    
    // Get text from body, coalescing whitespace
    const content = $('body').text().replace(/\s+/g, ' ').trim().substring(0, 15000);

    console.log(`[Crawler] Successfully crawled ${title}`);

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          url,
          title,
          description,
          content
        }
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in crawl-url:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
