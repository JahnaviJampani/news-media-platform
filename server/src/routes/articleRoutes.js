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
import {
  optionalAuth,
  protect,
  requireAdmin,
} from '../middleware/authMiddleware.js';

const router = Router();

// Public routes
router.get('/categories', getCategories);
router.get('/live', getLiveNews);
router.get('/admin/all', protect, requireAdmin, getAdminArticles);
router.get('/', getArticles);
router.get('/:idOrSlug', optionalAuth, getArticleByIdOrSlug);

// Admin routes
router.post('/sync', protect, requireAdmin, syncLiveNews);
router.post('/', protect, requireAdmin, createArticle);
router.put('/:id', protect, requireAdmin, updateArticle);
router.patch('/:id/publish', protect, requireAdmin, publishArticle);
router.delete('/:id', protect, requireAdmin, deleteArticle);

export default router;
