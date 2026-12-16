import { CATEGORIES } from '../config/constants.js';

const NEWSDATA_BASE_URL = 'https://newsdata.io/api/1/latest';
const CACHE_TTL_MS = 10 * 60 * 1000;

const cache = new Map();

export function clearNewsDataCache() {
  cache.clear();
}

function truncateText(text, maxLength) {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 3).trim()}...`;
}

function isValidHttpUrl(value) {
  if (!value) return false;
  try {
    const parsed = new URL(String(value).trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function resolveCategory(requestedCategory, apiCategories = []) {
  if (requestedCategory && requestedCategory !== 'All') {
    const matched = CATEGORIES.find(
      (c) => c.toLowerCase() === requestedCategory.trim().toLowerCase()
    );
    if (matched) return matched;
  }

  for (const raw of apiCategories || []) {
    const lower = String(raw).toLowerCase();
    const matched = CATEGORIES.find((c) => c.toLowerCase() === lower);
    if (matched) return matched;
  }

  return 'World';
}

function parsePubDate(pubDate) {
  if (!pubDate) return new Date().toISOString();
  const normalized = String(pubDate).trim().replace(' ', 'T');
  const withTz = /Z|[+-]\d{2}:?\d{2}$/.test(normalized)
    ? normalized
    : `${normalized}Z`;
  const parsed = new Date(withTz);
  return Number.isNaN(parsed.getTime())
    ? new Date().toISOString()
    : parsed.toISOString();
}

function buildContent(item) {
  const rawContent = String(item.content || '').trim();
  const isPaidPlaceholder =
    !rawContent || rawContent.toUpperCase().includes('ONLY AVAILABLE IN PAID');

  const description = String(item.description || '').trim();
  const sourceLabel = item.source_name || 'NewsData Wire';

  if (!isPaidPlaceholder) {
    return rawContent;
  }

  const paragraphs = [];
  if (description) {
    paragraphs.push(description);
  } else if (item.title) {
    paragraphs.push(item.title);
  }
  paragraphs.push(
    `Reported by ${sourceLabel}. Open the original source link below to read the full coverage.`
  );
  return paragraphs.join('\n\n');
}

function mapNewsDataArticle(item, requestedCategory) {
  const title = truncateText(item.title, 150) || 'Latest News Update';
  const summary =
    truncateText(item.description || item.title, 300) ||
    'Read the latest breaking news coverage.';
  const content = buildContent(item);
  const author =
    (Array.isArray(item.creator) && item.creator[0]) ||
    item.source_name ||
    'NEWS.MEDIA Wire';

  return {
    externalId: item.article_id ? String(item.article_id) : null,
    title,
    summary,
    content,
    category: resolveCategory(requestedCategory, item.category),
    imageUrl: isValidHttpUrl(item.image_url) ? item.image_url.trim() : '',
    sourceUrl: isValidHttpUrl(item.link) ? item.link.trim() : '',
    author: String(author).trim(),
    tags: Array.isArray(item.keywords)
      ? item.keywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 8)
      : [],
    status: 'Published',
    isFeatured: false,
    publishedAt: parsePubDate(item.pubDate),
  };
}

export async function fetchFromNewsData({ category, q, force = false } = {}) {
  const apiKey = process.env.NEWSDATA_API_KEY?.trim();
  if (!apiKey) {
    const error = new Error('NEWSDATA_API_KEY is not configured.');
    error.statusCode = 503;
    throw error;
  }

  const normalizedCategory =
    category && category !== 'All' ? category.trim() : '';
  const normalizedQuery = q ? q.trim() : '';
  const cacheKey = `${normalizedCategory.toLowerCase()}::${normalizedQuery.toLowerCase()}`;

  if (!force) {
    const cached = cache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return { articles: cached.articles, cached: true };
    }
  }

  const url = new URL(NEWSDATA_BASE_URL);
  url.searchParams.set('apikey', apiKey);
  url.searchParams.set('language', 'en');
  url.searchParams.set('removeduplicate', '1');

  if (normalizedCategory) {
    if (normalizedCategory.toLowerCase() === 'india') {
      url.searchParams.set('country', 'in');
    } else {
      url.searchParams.set('category', normalizedCategory.toLowerCase());
    }
  }

  if (normalizedQuery) {
    url.searchParams.set('q', normalizedQuery.slice(0, 100));
  }

  const response = await fetch(url);
  const payload = await response.json();

  if (!response.ok || payload.status === 'error') {
    const message =
      payload?.results?.message ||
      payload?.message ||
      'Failed to fetch news from NewsData.io.';
    const err = new Error(message);
    err.statusCode = response.status >= 400 ? response.status : 502;
    throw err;
  }

  const mapped = (payload.results || [])
    .filter((item) => item?.title)
    .map((item) => mapNewsDataArticle(item, normalizedCategory));

  cache.set(cacheKey, {
    articles: mapped,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return { articles: mapped, cached: false };
}
