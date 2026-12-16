import api from './api';

const getCategories = async () => {
  const response = await api.get('/articles/categories');
  return response.data;
};

const getAllArticles = async (params = {}) => {
  const response = await api.get('/articles', { params });
  return response.data;
};

const getLiveArticles = async (params = {}) => {
  const response = await api.get('/articles/live', { params });
  return response.data;
};

const syncLiveNews = async (payload = {}) => {
  const response = await api.post('/articles/sync', payload);
  return response.data;
};

const getAdminArticles = async (params = {}) => {
  const response = await api.get('/articles/admin/all', { params });
  return response.data;
};

const getArticleById = async (id) => {
  const response = await api.get(`/articles/${id}`);
  return response.data;
};

const createArticle = async (articleData) => {
  const response = await api.post('/articles', articleData);
  return response.data;
};

const updateArticle = async (id, articleData) => {
  const response = await api.put(`/articles/${id}`, articleData);
  return response.data;
};

const publishArticle = async (id, status) => {
  const response = await api.patch(`/articles/${id}/publish`, { status });
  return response.data;
};

const deleteArticle = async (id) => {
  const response = await api.delete(`/articles/${id}`);
  return response.data;
};

const articleService = {
  getCategories,
  getAllArticles,
  getLiveArticles,
  syncLiveNews,
  getAdminArticles,
  getArticleById,
  createArticle,
  updateArticle,
  publishArticle,
  deleteArticle,
};

export default articleService;
