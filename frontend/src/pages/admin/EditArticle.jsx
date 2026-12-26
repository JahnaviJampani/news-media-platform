
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import NewsForm from '../../components/admin/NewsForm';
import Loader from '../../components/common/Loader';
import articleService from '../../services/articleService';

function EditArticle() {
  // Retrieves the article ID from the URL parameters.
  const { id } = useParams();

  // Provides navigation between admin pages.
  const navigate = useNavigate();

  // Stores the article details fetched from the backend.
  const [article, setArticle] = useState(null);

  // Tracks the loading state while fetching article details.
  const [loading, setLoading] = useState(true);

  // Stores success messages after article operations.
  const [message, setMessage] = useState('');

  // Stores error messages when an operation fails.
  const [error, setError] = useState('');

  // Fetches the selected article whenever its URL ID changes.
  useEffect(() => {
    // Prevents state updates if the component unmounts before the request finishes.
    let isMounted = true;

    const loadArticle = async () => {
      try {
        setLoading(true);

        // Retrieves the article details using its unique ID.
        const data = await articleService.getArticleById(id);

        // Updates the article state only if the component is still mounted.
        if (isMounted) {
          setArticle(data.article || data);
        }
      } catch {
        // Sets the article to null if fetching fails.
        if (isMounted) {
          setArticle(null);
        }
      } finally {
        // Stops displaying the loader after the request completes.
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Initiates the article fetching process.
    loadArticle();

    // Cleanup function prevents updates after component unmounting.
    return () => {
      isMounted = false;
    };
  }, [id]);

  // Handles submission of updated article details from the NewsForm component.
  const handleUpdateArticle = async (articleData) => {
    // Clears previous success and error messages before submitting.
    setError('');
    setMessage('');

    try {
      // Sends the updated article data to the backend.
      const data = await articleService.updateArticle(id, articleData);

      // Stores the success message returned by the API.
      setMessage(data.message || 'Article updated successfully.');

      // Redirects to the article management page after a successful update.
      navigate('/admin/articles');
    } catch (err) {
      // Displays the backend error message or a default message if unavailable.
      setError(err.response?.data?.message || 'Unable to update article.');
    }
  };

  // Displays a loader while the selected article is being fetched.
  if (loading) {
    return <Loader message="Loading article..." />;
  }

  // Displays a fallback message if the article does not exist or could not be loaded.
  if (!article) {
    return (
      <div className="edit-article-not-found">
        <h2>Article Not Found</h2>
        <p>The article you are trying to edit does not exist.</p>

        {/* Returns the admin to the article management page. */}
        <button type="button" onClick={() => navigate('/admin/articles')}>
          Back to Manage Articles
        </button>
      </div>
    );
  }

  return (
    <div className="edit-article-page">
      {/* Provides navigation back to the article management page. */}
      <button
        type="button"
        className="admin-back-button"
        onClick={() => navigate('/admin/articles')}
      >
        <ArrowLeft size={17} />
        Back to Manage Articles
      </button>

      {/* Displays the page heading and article editing description. */}
      <div className="create-article-heading">
        <div>
          <span className="dashboard-eyebrow">CONTENT MANAGEMENT</span>
          <h1>Edit Article</h1>
          <p>Update your news report and publication details.</p>
        </div>
      </div>

      {/* Conditionally displays success and error feedback messages. */}
      {message && <div className="create-article-message">{message}</div>}
      {error && <p className="auth-error">{error}</p>}

      {/* Reuses the shared NewsForm component with existing article data.
          Submits the edited details through the handleUpdateArticle function. */}
      <NewsForm
        initialData={article}
        onSubmit={handleUpdateArticle}
        submitLabel="Update Article"
      />
    </div>
  );
}

export default EditArticle;
