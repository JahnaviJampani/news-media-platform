
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { isDbConnected } from '../config/db.js';
import Article from '../models/Article.js';
import { createSeedArticles } from './seedData.js';

// Initializes the in-memory article store using the default seed data.
let articles = createSeedArticles();

// Resets the in-memory article store with a fresh set of articles.
export function resetArticles(initialArticles = createSeedArticles()) {
  articles = initialArticles.map((article) => ({
    ...article,
    tags: [...(article.tags || [])],
  }));
}

// Converts an article title into a URL-friendly slug.
function slugify(title) {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return base || `article-${Date.now()}`;
}

// Escapes special regular expression characters in user-provided search values.
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Generates a unique slug by checking existing MongoDB or in-memory records.
async function generateUniqueSlug(title, excludeId = null) {
  const baseSlug = slugify(title);
  let candidate = baseSlug;
  let counter = 1;

  // Checks slug availability in MongoDB when the database is connected.
  if (isDbConnected()) {
    while (true) {
      const query = excludeId
        ? { slug: candidate, _id: { $ne: excludeId } }
        : { slug: candidate };

      const exists = await Article.exists(query);
      if (!exists) return candidate;

      counter += 1;
      candidate = `${baseSlug}-${counter}`;
    }
  }

  // Checks slug availability in the in-memory article store.
  while (
    articles.some(
      (article) => article.slug === candidate && article.id !== excludeId
    )
  ) {
    counter += 1;
    candidate = `${baseSlug}-${counter}`;
  }

  return candidate;
}

// Estimates article reading time based on an average reading speed of 200 words per minute.
function estimateReadTime(content = '') {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

// Converts tags into a consistent array format.
function normalizeTags(tags) {
  if (Array.isArray(tags)) {
    return tags.map((tag) => String(tag).trim()).filter(Boolean);
  }

  if (typeof tags === 'string') {
    return tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

// Checks whether an article contains the search term in its relevant fields.
function matchesSearchQuery(article, query) {
  const term = query.trim().toLowerCase();
  if (!term) return true;

  const haystack = [
    article.title,
    article.summary,
    article.category,
    article.author,
    ...(article.tags || []),
  ]
    .join(' ')
    .toLowerCase();

  return haystack.includes(term);
}

// Retrieves articles with optional filtering, sorting, and pagination.
export async function listArticles({
  includeDrafts = false,
  category,
  status,
  featured,
  q,
  sort = 'latest',
  page = 1,
  limit = 10,
  authorId,
} = {}) {
  // Validates pagination values and calculates the database offset.
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (safePage - 1) * safeLimit;

  // Uses MongoDB queries when a database connection is available.
  if (isDbConnected()) {
    const filter = {};

    // Restricts results to articles owned by the specified author.
    if (authorId) {
      filter.authorId = authorId;
    }

    // Applies publication status filtering based on the requested access level.
    if (!includeDrafts) {
      filter.status = 'Published';
    } else if (status && status !== 'All') {
      filter.status =
        status.toLowerCase() === 'published' ? 'Published' : 'Draft';
    }

    // Filters articles by category without case sensitivity.
    if (category && category !== 'All') {
      filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
    }

    // Includes only featured articles when the featured filter is enabled.
    if (featured === true || featured === 'true') {
      filter.isFeatured = true;
    }

    // Searches across article titles, summaries, categories, authors, and tags.
    if (q && q.trim()) {
      const regex = new RegExp(escapeRegex(q.trim()), 'i');

      filter.$or = [
        { title: regex },
        { summary: regex },
        { category: regex },
        { author: regex },
        { tags: regex },
      ];
    }

    // Selects the sorting order for trending or latest articles.
    const sortOption =
      sort === 'trending'
        ? { views: -1, publishedAt: -1, createdAt: -1 }
        : { publishedAt: -1, createdAt: -1 };

    // Fetches the requested page and total matching article count concurrently.
    const [docs, total] = await Promise.all([
      Article.find(filter).sort(sortOption).skip(skip).limit(safeLimit),
      Article.countDocuments(filter),
    ]);

    let stats;

    // Calculates total, published, and draft counts for admin views.
    if (includeDrafts) {
      const ownerFilter = authorId ? { authorId } : {};

      const [allCount, publishedCount, draftCount] = await Promise.all([
        Article.countDocuments(ownerFilter),
        Article.countDocuments({
          ...ownerFilter,
          status: 'Published',
        }),
        Article.countDocuments({
          ...ownerFilter,
          status: 'Draft',
        }),
      ]);

      stats = {
        total: allCount,
        published: publishedCount,
        drafts: draftCount,
      };
    }

    return {
      items: docs.map((doc) => doc.toJSON()),
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
      stats,
    };
  }

  // Uses the in-memory article store when MongoDB is unavailable.
  const ownedArticles = authorId
    ? articles.filter(
        (article) => String(article.authorId || '') === String(authorId)
      )
    : [...articles];

  let filtered = [...ownedArticles];

  // Applies publication status filtering for in-memory records.
  if (!includeDrafts) {
    filtered = filtered.filter((article) => article.status === 'Published');
  } else if (status && status !== 'All') {
    filtered = filtered.filter(
      (article) => article.status.toLowerCase() === status.toLowerCase()
    );
  }

  // Filters articles by the selected category.
  if (category && category !== 'All') {
    filtered = filtered.filter(
      (article) => article.category.toLowerCase() === category.toLowerCase()
    );
  }

  // Filters the results to include only featured articles when requested.
  if (featured === true || featured === 'true') {
    filtered = filtered.filter((article) => Boolean(article.isFeatured));
  }

  // Applies the search query across supported article fields.
  if (q && q.trim()) {
    filtered = filtered.filter((article) => matchesSearchQuery(article, q));
  }

  // Sorts articles by views for trending or publication date for latest.
  if (sort === 'trending') {
    filtered.sort((a, b) => {
      if (b.views !== a.views) return b.views - a.views;

      return (
        new Date(b.publishedAt || b.createdAt) -
        new Date(a.publishedAt || a.createdAt)
      );
    });
  } else {
    filtered.sort(
      (a, b) =>
        new Date(b.publishedAt || b.createdAt) -
        new Date(a.publishedAt || a.createdAt)
    );
  }

  // Calculates pagination details and extracts the requested page of results.
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const paginated = filtered.slice(skip, skip + safeLimit);

  return {
    items: paginated,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages,
    },
    // Provides article statistics for admin views.
    stats: includeDrafts
      ? {
          total: ownedArticles.length,
          published: ownedArticles.filter(
            (article) => article.status === 'Published'
          ).length,
          drafts: ownedArticles.filter(
            (article) => article.status === 'Draft'
          ).length,
        }
      : undefined,
  };
}

// Finds an article using its MongoDB ID or URL slug.
// Optionally restricts the search to a specific article owner.
export async function findArticleByIdOrSlug(idOrSlug, ownerId) {
  if (isDbConnected()) {
    // Supports both MongoDB ObjectId and article slug lookups.
    const query = mongoose.isValidObjectId(idOrSlug)
      ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] }
      : { slug: idOrSlug };

    if (ownerId) {
      query.authorId = ownerId;
    }

    const doc = await Article.findOne(query);
    return doc ? doc.toJSON() : null;
  }

  // Searches the in-memory store by ID or slug.
  return (
    articles.find(
      (article) =>
        (article.id === idOrSlug || article.slug === idOrSlug) &&
        (!ownerId || String(article.authorId || '') === String(ownerId))
    ) || null
  );
}

// Increments the view count of an article and returns the updated record.
export async function incrementArticleViews(id) {
  if (isDbConnected()) {
    if (!mongoose.isValidObjectId(id)) return null;

    const doc = await Article.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { returnDocument: 'after' }
    );

    return doc ? doc.toJSON() : null;
  }

  // Updates the view count directly in the in-memory store.
  const article = articles.find((item) => item.id === id);
  if (!article) return null;

  article.views += 1;
  return article;
}

// Creates a new article record in MongoDB or the in-memory store.
export async function createArticleRecord(data) {
  // Prepares publication details, slug, reading time, and tags.
  const isPublished = data.status === 'Published';
  const slug = await generateUniqueSlug(data.title);

  const readTime = data.readTime
    ? Number(data.readTime)
    : estimateReadTime(data.content);

  const tags = normalizeTags(data.tags);

  // Sets the publication date for published articles.
  const publishedAtValue = isPublished
    ? data.publishedAt
      ? new Date(data.publishedAt)
      : new Date()
    : null;

  // Creates the article document in MongoDB when connected.
  if (isDbConnected()) {
    const doc = await Article.create({
      title: data.title.trim(),
      slug,
      summary: data.summary.trim(),
      content: data.content.trim(),
      category: data.category,
      imageUrl: (data.imageUrl || '').trim(),
      sourceUrl: (data.sourceUrl || '').trim(),
      externalId: data.externalId || null,
      author: (data.author || 'NEWS.MEDIA Editorial Team').trim(),
      authorId: mongoose.isValidObjectId(data.authorId)
        ? data.authorId
        : null,
      tags,
      status: isPublished ? 'Published' : 'Draft',
      isFeatured: Boolean(data.isFeatured),
      views: 0,
      readTime,
      publishedAt: publishedAtValue,
    });

    return doc.toJSON();
  }

  // Creates an article object in memory when MongoDB is unavailable.
  const now = new Date().toISOString();

  const article = {
    id: `article-${crypto.randomUUID()}`,
    title: data.title.trim(),
    slug,
    summary: data.summary.trim(),
    content: data.content.trim(),
    category: data.category,
    imageUrl: (data.imageUrl || '').trim(),
    sourceUrl: (data.sourceUrl || '').trim(),
    externalId: data.externalId || null,
    author: (data.author || 'NEWS.MEDIA Editorial Team').trim(),

    authorId: data.authorId ? String(data.authorId) : null,

    tags,
    status: isPublished ? 'Published' : 'Draft',
    isFeatured: Boolean(data.isFeatured),
    views: 0,
    readTime,
    publishedAt: publishedAtValue ? publishedAtValue.toISOString() : null,
    createdAt: now,
    updatedAt: now,
  };

  articles.unshift(article);
  return article;
}

// Updates an existing article while checking ownership when an owner ID is supplied.
export async function updateArticleRecord(id, updates, ownerId) {
  if (isDbConnected()) {
    if (!mongoose.isValidObjectId(id)) return null;

    const filter = { _id: id };

    if (ownerId) {
      filter.authorId = ownerId;
    }

    const doc = await Article.findOne(filter);
    if (!doc) return null;

    // Determines the next title, content, and publication status.
    const nextTitle =
      updates.title !== undefined ? updates.title.trim() : doc.title;

    const nextContent =
      updates.content !== undefined ? updates.content.trim() : doc.content;

    const nextStatus =
      updates.status !== undefined ? updates.status : doc.status;

    // Regenerates the slug only when the article title changes.
    if (updates.title !== undefined && nextTitle !== doc.title) {
      doc.slug = await generateUniqueSlug(nextTitle, doc._id);
    }

    doc.title = nextTitle;

    // Applies only the fields included in the update request.
    if (updates.summary !== undefined) {
      doc.summary = updates.summary.trim();
    }

    doc.content = nextContent;

    if (updates.category !== undefined) {
      doc.category = updates.category;
    }

    if (updates.imageUrl !== undefined) {
      doc.imageUrl = updates.imageUrl.trim();
    }

    if (updates.author !== undefined) {
      doc.author = updates.author.trim();
    }

    if (updates.tags !== undefined) {
      doc.tags = normalizeTags(updates.tags);
    }

    if (updates.isFeatured !== undefined) {
      doc.isFeatured = Boolean(updates.isFeatured);
    }

    // Updates reading time when explicitly supplied or when content changes.
    doc.readTime =
      updates.readTime !== undefined
        ? Number(updates.readTime)
        : updates.content !== undefined
          ? estimateReadTime(nextContent)
          : doc.readTime;

    // Maintains publication date according to the updated status.
    if (nextStatus === 'Published' && !doc.publishedAt) {
      doc.publishedAt = new Date();
    } else if (nextStatus === 'Draft') {
      doc.publishedAt = null;
    }

    doc.status = nextStatus;

    await doc.save();
    return doc.toJSON();
  }

  // Finds the matching in-memory article and verifies ownership if required.
  const index = articles.findIndex(
    (article) =>
      article.id === id &&
      (!ownerId || String(article.authorId || '') === String(ownerId))
  );

  if (index === -1) return null;

  const existing = articles[index];
  const now = new Date().toISOString();

  // Determines the updated article values while retaining unchanged fields.
  const nextTitle =
    updates.title !== undefined ? updates.title.trim() : existing.title;

  const nextContent =
    updates.content !== undefined ? updates.content.trim() : existing.content;

  const nextStatus =
    updates.status !== undefined ? updates.status : existing.status;

  // Updates the publication date when the article is published or unpublished.
  let nextPublishedAt = existing.publishedAt;

  if (nextStatus === 'Published' && !existing.publishedAt) {
    nextPublishedAt = now;
  } else if (nextStatus === 'Draft') {
    nextPublishedAt = null;
  }

  // Creates an updated article object while preserving unchanged properties.
  const updated = {
    ...existing,
    title: nextTitle,
    slug:
      updates.title !== undefined && nextTitle !== existing.title
        ? await generateUniqueSlug(nextTitle, id)
        : existing.slug,
    summary:
      updates.summary !== undefined
        ? updates.summary.trim()
        : existing.summary,
    content: nextContent,
    category:
      updates.category !== undefined ? updates.category : existing.category,
    imageUrl:
      updates.imageUrl !== undefined
        ? updates.imageUrl.trim()
        : existing.imageUrl,
    author:
      updates.author !== undefined ? updates.author.trim() : existing.author,
    tags:
      updates.tags !== undefined ? normalizeTags(updates.tags) : existing.tags,
    status: nextStatus,
    isFeatured:
      updates.isFeatured !== undefined
        ? Boolean(updates.isFeatured)
        : existing.isFeatured,
    readTime:
      updates.readTime !== undefined
        ? Number(updates.readTime)
        : updates.content !== undefined
          ? estimateReadTime(nextContent)
          : existing.readTime,
    publishedAt: nextPublishedAt,
    updatedAt: now,
  };

  articles[index] = updated;
  return updated;
}

// Deletes an article from MongoDB or the in-memory store.
export async function deleteArticleRecord(id, ownerId) {
  if (isDbConnected()) {
    if (!mongoose.isValidObjectId(id)) return null;

    const filter = { _id: id };

    if (ownerId) {
      filter.authorId = ownerId;
    }

    // Deletes the matching database document while enforcing ownership.
    const doc = await Article.findOneAndDelete(filter);
    return doc ? doc.toJSON() : null;
  }

  // Finds and removes the matching article from the in-memory store.
  const index = articles.findIndex(
    (article) =>
      article.id === id &&
      (!ownerId || String(article.authorId || '') === String(ownerId))
  );

  if (index === -1) return null;

  const [removed] = articles.splice(index, 1);
  return removed;
}

// Synchronizes externally fetched news articles with the local article repository.
// Existing articles are skipped to prevent duplicate records.
export async function upsertSyncedArticles(items = []) {
  if (!items.length) {
    return { inserted: 0, skipped: 0, articles: [] };
  }

  let inserted = 0;
  let skipped = 0;
  const syncedArticles = [];

  // Checks for existing records and synchronizes articles through MongoDB.
  if (isDbConnected()) {
    // Collects external IDs and generated slugs for duplicate detection.
    const externalIds = items
      .map((item) => item.externalId)
      .filter(Boolean);
    const baseSlugs = items.map((item) => slugify(item.title));

    const orClauses = [{ slug: { $in: baseSlugs } }];
    if (externalIds.length) {
      orClauses.unshift({ externalId: { $in: externalIds } });
    }

    // Retrieves existing articles matching the supplied external IDs or slugs.
    const existingDocs = await Article.find({ $or: orClauses });
    const byExternalId = new Map();
    const bySlug = new Map();

    // Builds lookup maps to identify duplicate articles efficiently.
    for (const doc of existingDocs) {
      const json = doc.toJSON();
      if (json.externalId) byExternalId.set(json.externalId, json);
      bySlug.set(json.slug, json);
    }

    // Inserts new articles and skips records that already exist.
    for (const item of items) {
      const baseSlug = slugify(item.title);
      const existing =
        (item.externalId && byExternalId.get(item.externalId)) ||
        bySlug.get(baseSlug) ||
        null;

      if (existing) {
        skipped += 1;
        syncedArticles.push(existing);
      } else {
        const created = await createArticleRecord(item);
        inserted += 1;
        if (created.externalId) byExternalId.set(created.externalId, created);
        bySlug.set(created.slug, created);
        syncedArticles.push(created);
      }
    }

    return { inserted, skipped, articles: syncedArticles };
  }

  // Performs duplicate detection and synchronization using in-memory records.
  for (const item of items) {
    const baseSlug = slugify(item.title);
    const existing =
      articles.find(
        (article) =>
          (item.externalId && article.externalId === item.externalId) ||
          article.slug === baseSlug
      ) || null;

    if (existing) {
      skipped += 1;
      syncedArticles.push(existing);
    } else {
      const created = await createArticleRecord(item);
      inserted += 1;
      syncedArticles.push(created);
    }
  }

  return {
    inserted,
    skipped,
    articles: syncedArticles,
  };
}
