import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import NewsForm from '../../components/admin/NewsForm';
import articleService from '../../services/articleService';

function CreateArticle() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleCreateArticle = async (articleData) => {
    setError('');
    setMessage('');

    try {
      const data = await articleService.createArticle(articleData);
      setMessage(
        data.message ||
          (articleData.status === 'Published'
            ? 'Article published successfully.'
            : 'Article draft created successfully.')
      );
      navigate('/admin/articles');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save article.');
    }
  };

  return (
    <div className="create-article-page">
      <button
        type="button"
        className="admin-back-button"
        onClick={() => navigate('/admin/dashboard')}
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </button>

      <div className="create-article-heading">
        <div>
          <span className="dashboard-eyebrow">CONTENT MANAGEMENT</span>
          <h1>Create Article</h1>
          <p>Write, organize and publish a news report.</p>
        </div>
      </div>

      {message && <div className="create-article-message">{message}</div>}
      {error && <p className="auth-error">{error}</p>}

      <NewsForm onSubmit={handleCreateArticle} />
    </div>
  );
}

export default CreateArticle;
