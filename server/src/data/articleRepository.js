
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { isDbConnected } from '../config/db.js';
import Article from '../models/Article.js';
import { createSeedArticles } from './seedData.js';

let articles = createSeedArticles();

export function resetArticles(initialArticles = createSeedArticles()) {
  articles = initialArticles.map((article) => ({
    ...article,
    tags: [...(article.tags || [])],
  }));
}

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

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function generateUniqueSlug(title, excludeId = null) {
  const baseSlug = slugify(title);
  let candidate = baseSlug;
  let counter = 1;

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

function estimateReadTime(content = '') {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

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
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (safePage - 1) * safeLimit;

  if (isDbConnected()) {
    const filter = {};

    // Restrict admin results to the logged-in admin's articles.
    if (authorId) {
      filter.authorId = authorId;
    }

    if (!includeDrafts) {
      filter.status = 'Published';
    } else if (status && status !== 'All') {
      filter.status =
        status.toLowerCase() === 'published' ? 'Published' : 'Draft';
    }

    if (category && category !== 'All') {
      filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
    }

    if (featured === true || featured === 'true') {
      filter.isFeatured = true;
    }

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

    const sortOption =
      sort === 'trending'
        ? { views: -1, publishedAt: -1, createdAt: -1 }
        : { publishedAt: -1, createdAt: -1 };

    const [docs, total] = await Promise.all([
      Article.find(filter).sort(sortOption).skip(skip).limit(safeLimit),
      Article.countDocuments(filter),
    ]);

    let stats;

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

  // In-memory fallback.
  // Keep a separate list of this admin's articles for accurate statistics.
  const ownedArticles = authorId
    ? articles.filter(
        (article) => String(article.authorId || '') === String(authorId)
      )
    : [...articles];

  let filtered = [...ownedArticles];

  if (!includeDrafts) {
    filtered = filtered.filter((article) => article.status === 'Published');
  } else if (status && status !== 'All') {
    filtered = filtered.filter(
      (article) => article.status.toLowerCase() === status.toLowerCase()
    );
  }

  if (category && category !== 'All') {
    filtered = filtered.filter(
      (article) => article.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (featured === true || featured === 'true') {
    filtered = filtered.filter((article) => Boolean(article.isFeatured));
  }

  if (q && q.trim()) {
    filtered = filtered.filter((article) => matchesSearchQuery(article, q));
  }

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

export async function findArticleByIdOrSlug(idOrSlug, ownerId) {
  if (isDbConnected()) {
    const query = mongoose.isValidObjectId(idOrSlug)
      ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] }
      : { slug: idOrSlug };

    // Restrict lookup to the logged-in admin when an owner ID is provided.
    if (ownerId) {
      query.authorId = ownerId;
    }

    const doc = await Article.findOne(query);
    return doc ? doc.toJSON() : null;
  }

  return (
    articles.find(
      (article) =>
        (article.id === idOrSlug || article.slug === idOrSlug) &&
        (!ownerId || String(article.authorId || '') === String(ownerId))
    ) || null
  );
}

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

  const article = articles.find((item) => item.id === id);
  if (!article) return null;

  article.views += 1;
  return article;
}

export async function createArticleRecord(data) {
  const isPublished = data.status === 'Published';
  const slug = await generateUniqueSlug(data.title);

  const readTime = data.readTime
    ? Number(data.readTime)
    : estimateReadTime(data.content);

  const tags = normalizeTags(data.tags);

  const publishedAtValue = isPublished
    ? data.publishedAt
      ? new Date(data.publishedAt)
      : new Date()
    : null;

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

    // Store ownership in the in-memory fallback too.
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

export async function updateArticleRecord(id, updates, ownerId) {
  if (isDbConnected()) {
    if (!mongoose.isValidObjectId(id)) return null;

    // Find the article only if it belongs to this admin.
    const filter = { _id: id };

    if (ownerId) {
      filter.authorId = ownerId;
    }

    const doc = await Article.findOne(filter);
    if (!doc) return null;

    const nextTitle =
      updates.title !== undefined ? updates.title.trim() : doc.title;

    const nextContent =
      updates.content !== undefined ? updates.content.trim() : doc.content;

    const nextStatus =
      updates.status !== undefined ? updates.status : doc.status;

    if (updates.title !== undefined && nextTitle !== doc.title) {
      doc.slug = await generateUniqueSlug(nextTitle, doc._id);
    }

    doc.title = nextTitle;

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

    doc.readTime =
      updates.readTime !== undefined
        ? Number(updates.readTime)
        : updates.content !== undefined
          ? estimateReadTime(nextContent)
          : doc.readTime;

    if (nextStatus === 'Published' && !doc.publishedAt) {
      doc.publishedAt = new Date();
    } else if (nextStatus === 'Draft') {
      doc.publishedAt = null;
    }

    doc.status = nextStatus;

    await doc.save();
    return doc.toJSON();
  }

  const index = articles.findIndex(
    (article) =>
      article.id === id &&
      (!ownerId || String(article.authorId || '') === String(ownerId))
  );

  if (index === -1) return null;

  const existing = articles[index];
  const now = new Date().toISOString();

  const nextTitle =
    updates.title !== undefined ? updates.title.trim() : existing.title;

  const nextContent =
    updates.content !== undefined ? updates.content.trim() : existing.content;

  const nextStatus =
    updates.status !== undefined ? updates.status : existing.status;

  let nextPublishedAt = existing.publishedAt;

  if (nextStatus === 'Published' && !existing.publishedAt) {
    nextPublishedAt = now;
  } else if (nextStatus === 'Draft') {
    nextPublishedAt = null;
  }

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

export async function deleteArticleRecord(id, ownerId) {
  if (isDbConnected()) {
    if (!mongoose.isValidObjectId(id)) return null;

    // Delete only if the article belongs to this admin.
    const filter = { _id: id };

    if (ownerId) {
      filter.authorId = ownerId;
    }

    const doc = await Article.findOneAndDelete(filter);
    return doc ? doc.toJSON() : null;
  }

  const index = articles.findIndex(
    (article) =>
      article.id === id &&
      (!ownerId || String(article.authorId || '') === String(ownerId))
  );

  if (index === -1) return null;

  const [removed] = articles.splice(index, 1);
  return removed;
}

export async function upsertSyncedArticles(items = []) {
  if (!items.length) {
    return { inserted: 0, skipped: 0, articles: [] };
  }

  let inserted = 0;
  let skipped = 0;
  const syncedArticles = [];

  if (isDbConnected()) {
    const externalIds = items
      .map((item) => item.externalId)
      .filter(Boolean);
    const baseSlugs = items.map((item) => slugify(item.title));

    const orClauses = [{ slug: { $in: baseSlugs } }];
    if (externalIds.length) {
      orClauses.unshift({ externalId: { $in: externalIds } });
    }

    const existingDocs = await Article.find({ $or: orClauses });
    const byExternalId = new Map();
    const bySlug = new Map();
    for (const doc of existingDocs) {
      const json = doc.toJSON();
      if (json.externalId) byExternalId.set(json.externalId, json);
      bySlug.set(json.slug, json);
    }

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
