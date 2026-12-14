
import { useState, useEffect, useCallback } from 'react';
import articleService from '../services/articleService';

function useArticles(params = {}) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchArticles = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const data = await articleService.getAllArticles(params);

      setArticles(data.articles || data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load news articles.'
      );
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  return {
    articles,
    loading,
    error,
    refetch: fetchArticles,
  };
}

export default useArticles;
