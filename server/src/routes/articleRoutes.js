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

router.use(protect);

router.get('/categories', getCategories);
router.get('/live', getLiveNews);
router.get('/admin/all', requireAdmin, getAdminArticles);
router.get('/', getArticles);
router.get('/:idOrSlug', getArticleByIdOrSlug);

router.post('/sync', requireAdmin, syncLiveNews);
router.post('/', requireAdmin, createArticle);
router.put('/:id', requireAdmin, updateArticle);
router.patch('/:id/publish', requireAdmin, publishArticle);
router.delete('/:id', requireAdmin, deleteArticle);

export default router;
