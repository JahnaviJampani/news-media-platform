
import api from './api';

// Fetches the available article categories.
const getCategories = async () => {
  const response = await api.get('/articles/categories');
  return response.data;
};

// Retrieves all published articles with optional query parameters.
const getAllArticles = async (params = {}) => {
  const response = await api.get('/articles', { params });
  return response.data;
};

// Fetches live news articles with optional filtering and pagination parameters.
const getLiveArticles = async (params = {}) => {
  const response = await api.get('/articles/live', { params });
  return response.data;
};

// Requests synchronization of live news using the provided payload.
const syncLiveNews = async (payload = {}) => {
  const response = await api.post('/articles/sync', payload);
  return response.data;
};

// Retrieves all articles available in the admin panel.
const getAdminArticles = async (params = {}) => {
  const response = await api.get('/articles/admin/all', { params });
  return response.data;
};

// Fetches the details of a specific article using its ID.
const getArticleById = async (id) => {
  const response = await api.get(`/articles/${id}`);
  return response.data;
};

// Creates a new article using the supplied article data.
const createArticle = async (articleData) => {
  const response = await api.post('/articles', articleData);
  return response.data;
};

// Updates an existing article using its ID and updated data.
const updateArticle = async (id, articleData) => {
  const response = await api.put(`/articles/${id}`, articleData);
  return response.data;
};

// Updates the publication status of an article.
const publishArticle = async (id, status) => {
  const response = await api.patch(`/articles/${id}/publish`, { status });
  return response.data;
};

// Deletes an article using its ID.
const deleteArticle = async (id) => {
  const response = await api.delete(`/articles/${id}`);
  return response.data;
};

// Groups all article-related API functions into a single service object.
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
