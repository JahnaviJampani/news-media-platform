
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import NewsForm from '../../components/admin/NewsForm';

function CreateArticle() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');

  const handleCreateArticle = (articleData) => {
    console.log('Article details:', articleData);

    setMessage(
      articleData.status === 'Published'
        ? 'Article is ready to be published.'
        : 'Article draft is ready to be saved.'
    );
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

      {message && (
        <div className="create-article-message">
          {message}
        </div>
      )}

      <NewsForm onSubmit={handleCreateArticle} />
    </div>
  );
}

export default CreateArticle;
