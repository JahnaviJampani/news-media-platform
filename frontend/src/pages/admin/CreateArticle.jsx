import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import NewsForm from '../../components/admin/NewsForm';
import articleService from '../../services/articleService';

// Provide the page for creating and saving news articles.
function CreateArticle() {
  const navigate = useNavigate();

  // Track success and error messages for article creation.
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Submit article data from the form to the backend.
  const handleCreateArticle = async (articleData) => {
    setError('');
    setMessage('');

    try {
      const data = await articleService.createArticle(articleData);

      // Use the backend message or a fallback based on the article status.
      setMessage(
        data.message ||
          (articleData.status === 'Published'
            ? 'Article published successfully.'
            : 'Article draft created successfully.')
      );

      // Open the article management page after a successful save.
      navigate('/admin/articles');
    } catch (err) {
      // Display the backend error or a default message.
      setError(err.response?.data?.message || 'Unable to save article.');
    }
  };

  return (
    <div className="create-article-page">

      {/* Navigate back to the administrator dashboard */}
      <button
        type="button"
        className="admin-back-button"
        onClick={() => navigate('/admin/dashboard')}
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </button>

      {/* Page heading and description */}
      <div className="create-article-heading">
        <div>
          <span className="dashboard-eyebrow">CONTENT MANAGEMENT</span>
          <h1>Create Article</h1>
          <p>Write, organize and publish a news report.</p>
        </div>
      </div>

      {/* Display success or error messages when present */}
      {message && <div className="create-article-message">{message}</div>}
      {error && <p className="auth-error">{error}</p>}

      {/* Reuse the article form and pass the creation handler */}
      <NewsForm onSubmit={handleCreateArticle} />
    </div>
  );
}

export default CreateArticle;