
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

// Converts article status values into the application's standard format.
function normalizeStatus(status) {
  if (!status) return undefined;

  const lower = String(status).trim().toLowerCase();

  if (lower === 'published') return 'Published';
  if (lower === 'draft') return 'Draft';

  return null;
}

// Matches a category against the predefined list of supported categories.
function findMatchingCategory(category) {
  if (!category) return null;

  const lower = String(category).trim().toLowerCase();

  return CATEGORIES.find((item) => item.toLowerCase() === lower) || null;
}

// Validates whether a supplied image URL uses HTTP or HTTPS.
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

// Validates article fields and prepares a clean data object for database operations.
// Partial validation is used when updating only selected article fields.
function validateArticlePayload(body = {}, { partial = false } = {}) {
  const data = {};

  // Validates the article title and its maximum length.
  if (!partial || body.title !== undefined) {
    const title = String(body.title ?? '').trim();

    if (!title) return { error: 'Article title is required.' };

    if (title.length > 150) {
      return { error: 'Title cannot exceed 150 characters.' };
    }

    data.title = title;
  }

  // Validates the article summary and its maximum length.
  if (!partial || body.summary !== undefined) {
    const summary = String(body.summary ?? '').trim();

    if (!summary) return { error: 'Article summary is required.' };

    if (summary.length > 300) {
      return { error: 'Summary cannot exceed 300 characters.' };
    }

    data.summary = summary;
  }

  // Ensures that article content is provided when required.
  if (!partial || body.content !== undefined) {
    const content = String(body.content ?? '').trim();

    if (!content) return { error: 'Article content is required.' };

    data.content = content;
  }

  // Checks whether the selected category belongs to the supported category list.
  if (!partial || body.category !== undefined) {
    const matchedCategory = findMatchingCategory(body.category);

    if (!matchedCategory) {
      return {
        error: `Category must be one of: ${CATEGORIES.join(', ')}.`,
      };
    }

    data.category = matchedCategory;
  }

  // Validates and normalizes the article publication status.
  if (body.status !== undefined) {
    const normalizedStatus = normalizeStatus(body.status);

    if (!normalizedStatus) {
      return { error: 'Status must be Draft or Published.' };
    }

    data.status = normalizedStatus;
  } else if (!partial) {
    // New articles are saved as drafts by default.
    data.status = 'Draft';
  }

  // Validates and stores the article image URL when provided.
  if (body.imageUrl !== undefined) {
    if (!isValidHttpUrl(body.imageUrl)) {
      return { error: 'Image URL must be a valid http or https URL.' };
    }

    data.imageUrl = String(body.imageUrl).trim();
  }

  // Updates the article author when a non-empty author value is provided.
  if (body.author !== undefined) {
    const author = String(body.author).trim();

    if (author) data.author = author;
  }

  // Includes article tags when supplied.
  if (body.tags !== undefined) data.tags = body.tags;

  // Converts the featured article value into a boolean.
  if (body.isFeatured !== undefined) {
    data.isFeatured = Boolean(body.isFeatured);
  }

  // Validates and rounds the estimated article reading time.
  if (body.readTime !== undefined) {
    const readTime = Number(body.readTime);

    if (!Number.isFinite(readTime) || readTime < 1) {
      return { error: 'Read time must be a positive number.' };
    }

    data.readTime = Math.round(readTime);
  }

  return { data };
}

// Removes the full article content when preparing summaries for reader feeds.
function toFeedSummary(article) {
  const { content: _content, ...summaryFields } = article;
  return summaryFields;
}

// Returns the predefined list of available article categories.
export async function getCategories(_req, res) {
  return res.status(200).json({ categories: CATEGORIES });
}

// Fetches live news, synchronizes it with the application, and returns feed summaries.
export async function getLiveNews(req, res, next) {
  try {
    const { category, q, search } = req.query;

    // Retrieves news using the selected category or search query.
    const { articles: fetched, cached } = await fetchFromNewsData({
      category,
      q: q ?? search,
    });

    // Inserts new articles and updates existing synchronized records.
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

// Manually synchronizes live news using the supplied request parameters.
export async function syncLiveNews(req, res, next) {
  try {
    const { category, q, force } = req.body || {};

    const { articles: fetched, cached } = await fetchFromNewsData({
      category,
      q,
      force: force !== false,
    });

    // Saves the fetched articles and tracks newly inserted and skipped records.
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

// Retrieves published articles for the reader feed with filtering and pagination.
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

// Retrieves an article by its ID or slug and handles access based on publication status.
export async function getArticleByIdOrSlug(req, res, next) {
  try {
    const { idOrSlug } = req.params;

    const article = await findArticleByIdOrSlug(idOrSlug);

    // Returns a not-found response when the requested article does not exist.
    if (!article) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    // Allows administrators to access drafts while restricting readers to published articles.
    const isAdmin = req.user?.role === 'admin';

    if (article.status !== 'Published' && !isAdmin) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    // Increments the view count whenever a published article is accessed.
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

// Retrieves articles for the admin panel, including drafts and publication statistics.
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

// Validates and creates a new article under the authenticated admin's account.
export async function createArticle(req, res, next) {
  try {
    const { data, error } = validateArticlePayload(req.body, {
      partial: false,
    });

    // Stops article creation when the submitted data fails validation.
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

// Updates an existing article after validating the supplied fields.
export async function updateArticle(req, res, next) {
  try {
    const { id } = req.params;

    const { data, error } = validateArticlePayload(req.body, {
      partial: true,
    });

    // Returns a validation error without updating the article.
    if (error) {
      return res.status(400).json({ message: error });
    }

    // Updates the article while checking ownership through the repository.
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

// Changes an article's publication status between Draft and Published.
export async function publishArticle(req, res, next) {
  try {
    const { id } = req.params;

    // Finds the article belonging to the authenticated admin.
    const existing = await findArticleByIdOrSlug(
      id,
      req.user.id
    );

    if (!existing || existing.id !== id) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    let targetStatus;

    // Uses the requested status or toggles the current publication status.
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

    // Saves the updated publication status.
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

// Deletes an article belonging to the authenticated admin.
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
