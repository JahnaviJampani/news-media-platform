import { useState, useEffect, useCallback } from 'react';
import articleService from '../services/articleService';

// Custom hook for fetching and managing news articles.
function useArticles(params = {}) {
  // Store the fetched articles, loading state, and any errors.
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch articles from the backend using the provided query parameters.
  const fetchArticles = useCallback(async () => {
    try {
      // Start loading and clear any previous errors.
      setLoading(true);
      setError('');

      const data = await articleService.getAllArticles(params);

      // Support responses containing an articles property or a direct array.
      setArticles(data.articles || data);
    } catch (err) {
      // Display the backend error message or a default message.
      setError(
        err.response?.data?.message ||
        'Unable to load news articles.'
      );
    } finally {
      // Stop the loading indicator after the request completes.
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  // Fetch articles on mount and whenever the query parameters change.
  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  // Expose article data, request state, and a manual refresh function.
  return {
    articles,
    loading,
    error,
    refetch: fetchArticles,
  };
}

export default useArticles;