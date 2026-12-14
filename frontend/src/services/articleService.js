
import api from './api';

const getAllArticles = async (params = {}) => {
  const response = await api.get('/articles', { params });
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

const deleteArticle = async (id) => {
  const response = await api.delete(`/articles/${id}`);
  return response.data;
};

const articleService = {
  getAllArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
};

export default articleService;
