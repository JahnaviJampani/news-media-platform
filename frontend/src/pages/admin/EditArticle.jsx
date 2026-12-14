
import { useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import NewsForm from '../../components/admin/NewsForm';

const sampleArticles = [
  {
    id: '1',
    title: 'The Future of Digital Innovation',
    summary: 'Explore the latest developments in technology and digital innovation.',
    content: 'Technology continues to transform industries and everyday life. New developments in artificial intelligence, digital platforms and automation are creating opportunities across the world.',
    category: 'Technology',
    imageUrl: '',
    author: 'Technology Desk',
    status: 'Published'
  },
  {
    id: '2',
    title: 'Understanding the Global Economy',
    summary: 'A closer look at changing economic trends around the world.',
    content: 'The global economy continues to evolve as businesses, governments and consumers respond to changing market conditions.',
    category: 'Business',
    imageUrl: '',
    author: 'Business Desk',
    status: 'Draft'
  },
  {
    id: '3',
    title: 'New Developments in Scientific Research',
    summary: 'Discover recent developments and innovations in scientific research.',
    content: 'Scientific research plays an important role in understanding the world and developing solutions to complex challenges.',
    category: 'Science',
    imageUrl: '',
    author: 'Science Desk',
    status: 'Published'
  },
  {
    id: '4',
    title: 'The Changing World of Sports',
    summary: 'Explore how sports continue to evolve around the world.',
    content: 'Sports continue to bring people together while technology, training and new approaches influence modern competition.',
    category: 'Sports',
    imageUrl: '',
    author: 'Sports Desk',
    status: 'Draft'
  },
  {
    id: '5',
    title: 'Digital Services and Their Impact on India',
    summary: 'An overview of the growing role of digital services in India.',
    content: 'Digital services are becoming an increasingly important part of everyday life, business and public services in India.',
    category: 'India',
    imageUrl: '',
    author: 'India Desk',
    status: 'Published'
  }
];

function EditArticle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');

  const article = sampleArticles.find((item) => item.id === id);

  const handleUpdateArticle = (articleData) => {
    console.log('Updated article:', articleData);

    setMessage(
      articleData.status === 'Published'
        ? 'Article update is ready to be published.'
        : 'Article draft update is ready to be saved.'
    );
  };

  if (!article) {
    return (
      <div className="edit-article-not-found">
        <h2>Article Not Found</h2>
        <p>The article you are trying to edit does not exist.</p>
        <button
          type="button"
          onClick={() => navigate('/admin/articles')}
        >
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

      {message && (
        <div className="create-article-message">
          {message}
        </div>
      )}

      <NewsForm
        initialData={article}
        onSubmit={handleUpdateArticle}
        submitLabel="Update Article"
      />

    </div>
  );
}

export default EditArticle;
