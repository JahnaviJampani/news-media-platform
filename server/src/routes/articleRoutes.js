import { Router } from 'express';
import {
  createArticle,
  deleteArticle,
  getAdminArticles,
  getArticleByIdOrSlug,
  getArticles,
  getCategories,
  getLiveNews,
  publishArticle,
  syncLiveNews,
  updateArticle,
} from '../controllers/articleController.js';
import { protect, requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

// Apply authentication to all article routes.
// Every request must have a valid user session.
router.use(protect);

// Reader-accessible routes for browsing articles and categories.
router.get('/categories', getCategories);
router.get('/live', getLiveNews);
router.get('/', getArticles);
router.get('/:idOrSlug', getArticleByIdOrSlug);

// Admin-only route for retrieving all articles, including drafts.
router.get('/admin/all', requireAdmin, getAdminArticles);

// Admin-only route for synchronizing external live news.
router.post('/sync', requireAdmin, syncLiveNews);

// Admin-only route for creating a new article.
router.post('/', requireAdmin, createArticle);

// Admin-only route for updating an existing article.
router.put('/:id', requireAdmin, updateArticle);

// Admin-only route for publishing an article.
router.patch('/:id/publish', requireAdmin, publishArticle);

// Admin-only route for deleting an article.
router.delete('/:id', requireAdmin, deleteArticle);

export default router;