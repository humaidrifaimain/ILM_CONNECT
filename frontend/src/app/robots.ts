import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Public pages are open to search engines and AI assistants; accounts, dashboards and the API are not.
const privatePaths = ['/admin', '/student', '/lecturer', '/auth', '/login', '/api/'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: privatePaths },
      {
        userAgent: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'Bingbot'],
        allow: ['/', '/llms.txt'],
        disallow: privatePaths,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
