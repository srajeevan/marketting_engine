
import { Platform } from "../types";

const SUPABASE_URL = process.env.SUPABASE_URL as string;
const SUPABASE_KEY = process.env.SUPABASE_KEY as string;

export interface CrawlResult {
  url: string;
  title: string;
  description: string;
  content: string;
}

export const crawler = {
  /**
   * Fetches and parses content from a URL via Supabase Edge Function
   */
  async scanUrl(url: string): Promise<CrawlResult> {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/crawl-url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'apikey': SUPABASE_KEY, // Explicitly add apikey to satisfy Supabase Gateway
      },
      body: JSON.stringify({ url }),
    });

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.error || 'Failed to crawl URL');
    }

    return result.data;
  }
};
