import { CATEGORIES } from '../config/constants.js';

// NewsData.io latest-news API endpoint.
const NEWSDATA_BASE_URL = 'https://newsdata.io/api/1/latest';

// Stores fetched news for 10 minutes to reduce repeated API requests.
const CACHE_TTL_MS = 10 * 60 * 1000;

// In-memory cache for storing news results by category and search query.
const cache = new Map();

// Clears all cached NewsData.io responses.
export function clearNewsDataCache() {
  cache.clear();
}

// Cleans and shortens text to fit the specified maximum length.
function truncateText(text, maxLength) {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 3).trim()}...`;
}

// Validates whether a value is a properly formatted HTTP or HTTPS URL.
function isValidHttpUrl(value) {
  if (!value) return false;

  try {
    const parsed = new URL(String(value).trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

// Matches the requested category or API-provided category
// against the application's predefined categories.
// Defaults to World when no matching category is found.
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

// Converts the publication date returned by NewsData.io into ISO format.
// Uses the current date when the source date is missing or invalid.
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

// Builds article content using the API's full content when available.
// If the API returns a paid-content placeholder, uses the description
// or title along with a reference to the original source.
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

// Converts an individual NewsData.io response into the article structure
// used by the NEWS.MEDIA application.
function mapNewsDataArticle(item, requestedCategory) {
  const title = truncateText(item.title, 150) || 'Latest News Update';

  const summary =
    truncateText(item.description || item.title, 300) ||
    'Read the latest breaking news coverage.';

  const content = buildContent(item);

  // Determines the article author using the available source information.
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

    // Include image and source links only when they are valid HTTP/HTTPS URLs.
    imageUrl: isValidHttpUrl(item.image_url) ? item.image_url.trim() : '',
    sourceUrl: isValidHttpUrl(item.link) ? item.link.trim() : '',

    author: String(author).trim(),

    // Converts API keywords into a clean tag array with a maximum of eight tags.
    tags: Array.isArray(item.keywords)
      ? item.keywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 8)
      : [],

    // External news articles are initially marked as published and not featured.
    status: 'Published',
    isFeatured: false,
    publishedAt: parsePubDate(item.pubDate),
  };
}

// Fetches the latest news from NewsData.io using an optional category and search query.
// Supports cached responses and forced refresh requests.
export async function fetchFromNewsData({ category, q, force = false } = {}) {
  // Retrieve the API key from environment variables.
  const apiKey = process.env.NEWSDATA_API_KEY?.trim();

  // Stop the request when the API key is not configured.
  if (!apiKey) {
    const error = new Error('NEWSDATA_API_KEY is not configured.');
    error.statusCode = 503;
    throw error;
  }

  // Normalize the category and search query before building the request.
  const normalizedCategory =
    category && category !== 'All' ? category.trim() : '';

  const normalizedQuery = q ? q.trim() : '';

  // Generate a unique cache key for each category and search combination.
  const cacheKey = `${normalizedCategory.toLowerCase()}::${normalizedQuery.toLowerCase()}`;

  // Return cached articles when available and not expired,
  // unless a forced refresh has been requested.
  if (!force) {
    const cached = cache.get(cacheKey);

    if (cached && cached.expiresAt > Date.now()) {
      return { articles: cached.articles, cached: true };
    }
  }

  // Construct the NewsData.io request URL and configure its basic parameters.
  const url = new URL(NEWSDATA_BASE_URL);
  url.searchParams.set('apikey', apiKey);
  url.searchParams.set('language', 'en');
  url.searchParams.set('removeduplicate', '1');

  // Apply category-based filtering.
  // India is handled through the country parameter instead of the category parameter.
  if (normalizedCategory) {
    if (normalizedCategory.toLowerCase() === 'india') {
      url.searchParams.set('country', 'in');
    } else {
      url.searchParams.set('category', normalizedCategory.toLowerCase());
    }
  }

  // Add the search query when provided, limiting it to 100 characters.
  if (normalizedQuery) {
    url.searchParams.set('q', normalizedQuery.slice(0, 100));
  }

  // Send the request to NewsData.io and parse the JSON response.
  const response = await fetch(url);
  const payload = await response.json();

  // Handle HTTP errors and API-level error responses.
  if (!response.ok || payload.status === 'error') {
    const message =
      payload?.results?.message ||
      payload?.message ||
      'Failed to fetch news from NewsData.io.';

    const err = new Error(message);
    err.statusCode = response.status >= 400 ? response.status : 502;
    throw err;
  }

  // Remove invalid article entries and convert the remaining results
  // into the application's standard article format.
  const mapped = (payload.results || [])
    .filter((item) => item?.title)
    .map((item) => mapNewsDataArticle(item, normalizedCategory));

  // Store the mapped articles in the cache with their expiration time.
  cache.set(cacheKey, {
    articles: mapped,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  // Return the fetched articles and indicate that the response was not cached.
  return { articles: mapped, cached: false };
}