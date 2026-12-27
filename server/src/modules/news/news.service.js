const NEWS_FEEDS = [
  { name: 'ESPNcricinfo', url: 'https://www.espncricinfo.com/rss/content/story/feeds/0.xml' },
  { name: 'BBC Sport Cricket', url: 'https://feeds.bbci.co.uk/sport/cricket/rss.xml' },
];

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const FETCH_TIMEOUT_MS = 6000;

let cachedPayload = null;
let cacheExpiresAt = 0;

function decodeHtmlEntities(str = '') {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block, tagName) {
  const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(regex);
  return match ? decodeHtmlEntities(match[1]) : '';
}

function extractImageUrl(block) {
  const mediaMatch = block.match(/<(?:media:thumbnail|media:content|enclosure)[^>]+url=["']([^"']+)["']/i);
  if (mediaMatch && mediaMatch[1] && /^https?:\/\//i.test(mediaMatch[1])) {
    return mediaMatch[1];
  }
  return '';
}

function parseRssItems(xmlText, sourceName) {
  const items = [];
  const itemMatches = xmlText.match(/<item\b[\s\S]*?<\/item>/gi) || [];

  for (let i = 0; i < itemMatches.length && items.length < 10; i += 1) {
    const block = itemMatches[i];
    const title = extractTag(block, 'title');
    const url = extractTag(block, 'link');
    const summary = extractTag(block, 'description').slice(0, 200);
    const pubDateRaw = extractTag(block, 'pubDate');
    const imageUrl = extractImageUrl(block);

    if (!title || !url || !/^https?:\/\//i.test(url)) continue;

    const parsedDate = pubDateRaw ? new Date(pubDateRaw) : null;
    const publishedAt =
      parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : null;

    items.push({
      id: `${sourceName.toLowerCase().replace(/\s+/g, '-')}-${i}-${Buffer.from(url).toString('base64').slice(0, 10)}`,
      title,
      summary,
      source: sourceName,
      url,
      imageUrl,
      publishedAt,
    });
  }

  return items;
}

async function fetchFeed(feed) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'KrikbuzzLive/1.0 (+cricket-news-aggregator)',
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
    });
    if (!res.ok) {
      throw new Error(`Feed HTTP ${res.status}`);
    }
    const xml = await res.text();
    const articles = parseRssItems(xml, feed.name);
    if (articles.length === 0) {
      throw new Error('No articles parsed');
    }
    return { articles, source: feed.name };
  } finally {
    clearTimeout(timer);
  }
}

async function getLatestCricketNews() {
  if (cachedPayload && Date.now() < cacheExpiresAt) {
    return cachedPayload;
  }

  for (const feed of NEWS_FEEDS) {
    try {
      const { articles, source } = await fetchFeed(feed);
      cachedPayload = {
        articles,
        source,
        fetchedAt: new Date().toISOString(),
      };
      cacheExpiresAt = Date.now() + CACHE_TTL_MS;
      return cachedPayload;
    } catch (_err) {
      // Try next feed
    }
  }

  // Graceful fallback if all external feeds are unreachable
  return (
    cachedPayload || {
      articles: [],
      source: null,
      fetchedAt: new Date().toISOString(),
    }
  );
}

function resetNewsCache() {
  cachedPayload = null;
  cacheExpiresAt = 0;
}

module.exports = {
  getLatestCricketNews,
  parseRssItems,
  resetNewsCache,
};

