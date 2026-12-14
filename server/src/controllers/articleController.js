import { CATEGORIES } from '../config/constants.js';
import {
  createArticleRecord,
  deleteArticleRecord,
  findArticleByIdOrSlug,
  incrementArticleViews,
  listArticles,
  updateArticleRecord,
} from '../data/articleRepository.js';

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

function toFeedSummary(article) {
  const { content: _content, ...summaryFields } = article;
  return summaryFields;
}

export async function getCategories(_req, res) {
  return res.status(200).json({ categories: CATEGORIES });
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
      await incrementArticleViews(article.id);
    }

    return res.status(200).json({ article });
  } catch (error) {
    return next(error);
  }
}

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

export async function createArticle(req, res, next) {
  try {
    const {
      title,
      summary,
      content,
      category,
      imageUrl,
      author,
      tags,
      status,
      isFeatured,
      readTime,
    } = req.body || {};

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: 'Article title is required.' });
    }
    if (!summary || !String(summary).trim()) {
      return res.status(400).json({ message: 'Article summary is required.' });
    }
    if (!content || !String(content).trim()) {
      return res.status(400).json({ message: 'Article content is required.' });
    }

    const matchedCategory = findMatchingCategory(category);
    if (!matchedCategory) {
      return res.status(400).json({
        message: `Category must be one of: ${CATEGORIES.join(', ')}.`,
      });
    }

    const normalizedStatus = status ? normalizeStatus(status) : 'Draft';
    if (!normalizedStatus) {
      return res
        .status(400)
        .json({ message: 'Status must be Draft or Published.' });
    }

    const article = await createArticleRecord({
      title: String(title),
      summary: String(summary),
      content: String(content),
      category: matchedCategory,
      imageUrl,
      author: author || req.user?.name,
      authorId: req.user?.id,
      tags,
      status: normalizedStatus,
      isFeatured,
      readTime,
    });

    return res.status(201).json({
      message:
        article.status === 'Published'
          ? 'Article published successfully.'
          : 'Article draft created successfully.',
      article,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateArticle(req, res, next) {
  try {
    const { id } = req.params;
    const payload = { ...(req.body || {}) };

    if (payload.category !== undefined) {
      const matchedCategory = findMatchingCategory(payload.category);
      if (!matchedCategory) {
        return res.status(400).json({
          message: `Category must be one of: ${CATEGORIES.join(', ')}.`,
        });
      }
      payload.category = matchedCategory;
    }

    if (payload.status !== undefined) {
      const normalizedStatus = normalizeStatus(payload.status);
      if (!normalizedStatus) {
        return res
          .status(400)
          .json({ message: 'Status must be Draft or Published.' });
      }
      payload.status = normalizedStatus;
    }

    const updated = await updateArticleRecord(id, payload);
    if (!updated) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    return res.status(200).json({
      message: 'Article updated successfully.',
      article: updated,
    });
  } catch (error) {
    return next(error);
  }
}

export async function publishArticle(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await findArticleByIdOrSlug(id);

    if (!existing || existing.id !== id) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    let targetStatus;
    if (req.body?.status !== undefined) {
      targetStatus = normalizeStatus(req.body.status);
      if (!targetStatus) {
        return res
          .status(400)
          .json({ message: 'Status must be Draft or Published.' });
      }
    } else {
      targetStatus = existing.status === 'Published' ? 'Draft' : 'Published';
    }

    const updated = await updateArticleRecord(id, { status: targetStatus });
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

export async function deleteArticle(req, res, next) {
  try {
    const { id } = req.params;
    const removed = await deleteArticleRecord(id);
    if (!removed) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    return res.status(200).json({ message: 'Article deleted successfully.' });
  } catch (error) {
    return next(error);
  }
}

