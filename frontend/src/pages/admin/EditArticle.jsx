import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import NewsForm from '../../components/admin/NewsForm';
import Loader from '../../components/common/Loader';
import articleService from '../../services/articleService';

function EditArticle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadArticle = async () => {
      try {
        setLoading(true);
        const data = await articleService.getArticleById(id);
        if (isMounted) {
          setArticle(data.article || data);
        }
      } catch {
        if (isMounted) {
          setArticle(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadArticle();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleUpdateArticle = async (articleData) => {
    setError('');
    setMessage('');

    try {
      const data = await articleService.updateArticle(id, articleData);
      setMessage(data.message || 'Article updated successfully.');
      navigate('/admin/articles');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update article.');
    }
  };

  if (loading) {
    return <Loader message="Loading article..." />;
  }

  if (!article) {
    return (
      <div className="edit-article-not-found">
        <h2>Article Not Found</h2>
        <p>The article you are trying to edit does not exist.</p>
        <button type="button" onClick={() => navigate('/admin/articles')}>
          Back to Manage Articles
        </button>
      </div>
    );
  }

  return (
    <div className="edit-article-page">
      <button
        type="button"
        className="admin-back-button"
        onClick={() => navigate('/admin/articles')}
      >
        <ArrowLeft size={17} />
        Back to Manage Articles
      </button>

      <div className="create-article-heading">
        <div>
          <span className="dashboard-eyebrow">CONTENT MANAGEMENT</span>
          <h1>Edit Article</h1>
          <p>Update your news report and publication details.</p>
        </div>
      </div>

      {message && <div className="create-article-message">{message}</div>}
      {error && <p className="auth-error">{error}</p>}

      <NewsForm
        initialData={article}
        onSubmit={handleUpdateArticle}
        submitLabel="Update Article"
      />
    </div>
  );
}

export default EditArticle;
