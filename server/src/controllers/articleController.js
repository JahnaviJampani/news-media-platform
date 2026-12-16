
import { CATEGORIES } from '../config/constants.js';
import {
  createArticleRecord,
  deleteArticleRecord,
  findArticleByIdOrSlug,
  incrementArticleViews,
  listArticles,
  updateArticleRecord,
  upsertSyncedArticles,
} from '../data/articleRepository.js';
import { fetchFromNewsData } from '../services/newsDataService.js';

function normalizeStatus(status) {
  if (!status) return undefined;

  const lower = String(status).trim().toLowerCase();

  if (lower === 'published') return 'Published';
  if (lower === 'draft') return 'Draft';

  return null;
}

function findMatchingCategory(category) {
  if (!category) return null;

  const lower = String(category).trim().toLowerCase();

  return CATEGORIES.find((item) => item.toLowerCase() === lower) || null;
}

function isValidHttpUrl(value) {
  const trimmed = String(value || '').trim();

  if (!trimmed) return true;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateArticlePayload(body = {}, { partial = false } = {}) {
  const data = {};

  if (!partial || body.title !== undefined) {
    const title = String(body.title ?? '').trim();

    if (!title) return { error: 'Article title is required.' };

    if (title.length > 150) {
      return { error: 'Title cannot exceed 150 characters.' };
    }

    data.title = title;
  }

  if (!partial || body.summary !== undefined) {
    const summary = String(body.summary ?? '').trim();

    if (!summary) return { error: 'Article summary is required.' };

    if (summary.length > 300) {
      return { error: 'Summary cannot exceed 300 characters.' };
    }

    data.summary = summary;
  }

  if (!partial || body.content !== undefined) {
    const content = String(body.content ?? '').trim();

    if (!content) return { error: 'Article content is required.' };

    data.content = content;
  }

  if (!partial || body.category !== undefined) {
    const matchedCategory = findMatchingCategory(body.category);

    if (!matchedCategory) {
      return {
        error: `Category must be one of: ${CATEGORIES.join(', ')}.`,
      };
    }

    data.category = matchedCategory;
  }

  if (body.status !== undefined) {
    const normalizedStatus = normalizeStatus(body.status);

    if (!normalizedStatus) {
      return { error: 'Status must be Draft or Published.' };
    }

    data.status = normalizedStatus;
  } else if (!partial) {
    data.status = 'Draft';
  }

  if (body.imageUrl !== undefined) {
    if (!isValidHttpUrl(body.imageUrl)) {
      return { error: 'Image URL must be a valid http or https URL.' };
    }

    data.imageUrl = String(body.imageUrl).trim();
  }

  if (body.author !== undefined) {
    const author = String(body.author).trim();

    if (author) data.author = author;
  }

  if (body.tags !== undefined) data.tags = body.tags;

  if (body.isFeatured !== undefined) {
    data.isFeatured = Boolean(body.isFeatured);
  }

  if (body.readTime !== undefined) {
    const readTime = Number(body.readTime);

    if (!Number.isFinite(readTime) || readTime < 1) {
      return { error: 'Read time must be a positive number.' };
    }

    data.readTime = Math.round(readTime);
  }

  return { data };
}

function toFeedSummary(article) {
  const { content: _content, ...summaryFields } = article;
  return summaryFields;
}

export async function getCategories(_req, res) {
  return res.status(200).json({ categories: CATEGORIES });
}

export async function getLiveNews(req, res, next) {
  try {
    const { category, q, search } = req.query;

    const { articles: fetched, cached } = await fetchFromNewsData({
      category,
      q: q ?? search,
    });

    const synced = await upsertSyncedArticles(fetched);

    return res.status(200).json({
      articles: synced.articles.map(toFeedSummary),
      cached,
      inserted: synced.inserted,
    });
  } catch (error) {
    return next(error);
  }
}

export async function syncLiveNews(req, res, next) {
  try {
    const { category, q, force } = req.body || {};

    const { articles: fetched, cached } = await fetchFromNewsData({
      category,
      q,
      force: force !== false,
    });

    const synced = await upsertSyncedArticles(fetched);

    return res.status(200).json({
      message: `Synced ${synced.inserted} new articles (${synced.skipped} already existed).`,
      inserted: synced.inserted,
      skipped: synced.skipped,
      cached,
      articles: synced.articles,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getArticles(req, res, next) {
  try {
    const { category, featured, q, search, sort, page, limit } = req.query;

    const result = await listArticles({
      includeDrafts: false,
      category,
      featured,
      q: q ?? search,
      sort,
      page,
      limit,
    });

    return res.status(200).json({
      articles: result.items.map(toFeedSummary),
      pagination: result.pagination,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getArticleByIdOrSlug(req, res, next) {
  try {
    const { idOrSlug } = req.params;

    const article = await findArticleByIdOrSlug(idOrSlug);

    if (!article) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    const isAdmin = req.user?.role === 'admin';

    if (article.status !== 'Published' && !isAdmin) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    if (article.status === 'Published') {
      const updated = await incrementArticleViews(article.id);

      return res.status(200).json({
        article: updated || article,
      });
    }

    return res.status(200).json({ article });
  } catch (error) {
    return next(error);
  }
}

// Each admin receives only their own articles and statistics.
export async function getAdminArticles(req, res, next) {
  try {
    const { category, status, q, search, sort, page, limit } = req.query;

    const result = await listArticles({
      includeDrafts: true,
      category,
      status,
      q: q ?? search,
      sort,
      page,
      limit,
      authorId: req.user.id,
    });

    return res.status(200).json({
      articles: result.items,
      pagination: result.pagination,
      stats: result.stats,
    });
  } catch (error) {
    return next(error);
  }
}

// New articles are automatically assigned to their creator.
export async function createArticle(req, res, next) {
  try {
    const { data, error } = validateArticlePayload(req.body, {
      partial: false,
    });

    if (error) {
      return res.status(400).json({ message: error });
    }

    const article = await createArticleRecord({
      ...data,
      author: data.author || req.user?.name,
      authorId: req.user.id,
    });

    return res.status(201).json({
      message:
        article.status === 'Published'
          ? 'Article published successfully.'
          : 'Article draft created successfully.',
      article,
    });
  } catch (err) {
    return next(err);
  }
}

// An admin can update only an article they own.
export async function updateArticle(req, res, next) {
  try {
    const { id } = req.params;

    const { data, error } = validateArticlePayload(req.body, {
      partial: true,
    });

    if (error) {
      return res.status(400).json({ message: error });
    }

    const updated = await updateArticleRecord(
      id,
      data,
      req.user.id
    );

    if (!updated) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    return res.status(200).json({
      message: 'Article updated successfully.',
      article: updated,
    });
  } catch (err) {
    return next(err);
  }
}

// Publishing and unpublishing are also restricted to the owner.
export async function publishArticle(req, res, next) {
  try {
    const { id } = req.params;

    const existing = await findArticleByIdOrSlug(
      id,
      req.user.id
    );

    if (!existing || existing.id !== id) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    let targetStatus;

    if (req.body?.status !== undefined) {
      targetStatus = normalizeStatus(req.body.status);

      if (!targetStatus) {
        return res.status(400).json({
          message: 'Status must be Draft or Published.',
        });
      }
    } else {
      targetStatus =
        existing.status === 'Published' ? 'Draft' : 'Published';
    }

    const updated = await updateArticleRecord(
      id,
      { status: targetStatus },
      req.user.id
    );

    if (!updated) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    return res.status(200).json({
      message:
        updated.status === 'Published'
          ? 'Article published successfully.'
          : 'Article unpublished (moved to Draft).',
      article: updated,
    });
  } catch (error) {
    return next(error);
  }
}

// An admin can delete only an article they own.
export async function deleteArticle(req, res, next) {
  try {
    const { id } = req.params;

    const removed = await deleteArticleRecord(
      id,
      req.user.id
    );

    if (!removed) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    return res.status(200).json({
      message: 'Article deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
}
