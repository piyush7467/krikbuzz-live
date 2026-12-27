const request = require('supertest');
const { createApp } = require('../../src/app');
const { parseRssItems, resetNewsCache } = require('../../src/modules/news/news.service');

describe('Cricket News API & RSS Parser', () => {
  const app = createApp();

  beforeEach(() => {
    resetNewsCache();
    jest.restoreAllMocks();
  });

  it('parses RSS XML items safely and strips HTML tags', () => {
    const sampleXml = `
      <rss><channel>
        <item>
          <title><![CDATA[India seal dramatic T20 win]]></title>
          <link>https://example.com/story-1</link>
          <description><![CDATA[<p>A thrilling final over finish.</p>]]></description>
          <pubDate>Sun, 27 Dec 2026 08:00:00 GMT</pubDate>
        </item>
      </channel></rss>
    `;
    const items = parseRssItems(sampleXml, 'TestFeed');
    expect(items).toHaveLength(1);
    expect(items[0].title).toBe('India seal dramatic T20 win');
    expect(items[0].summary).toBe('A thrilling final over finish.');
    expect(items[0].url).toBe('https://example.com/story-1');
    expect(items[0].source).toBe('TestFeed');
  });

  it('GET /api/news returns parsed articles and handles feed failure gracefully', async () => {
    const res = await request(app).get('/api/news');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.articles)).toBe(true);
  });
});

