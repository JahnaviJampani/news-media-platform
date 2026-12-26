import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock, ArrowLeft, UserCircle, CalendarDays } from 'lucide-react';
import CategoryBar from '../../components/reader/CategoryBar';
import Loader from '../../components/common/Loader';
import articleService from '../../services/articleService';

// Format article publication dates using the Indian date format.
function formatPublishedDate(dateValue) {
  if (!dateValue) return 'Recently published';
  return new Date(dateValue).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function ArticleDetails() {
  // Retrieve the article ID from the current route.
  const { id } = useParams();

  // Manage the fetched article data and loading state.
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch the selected article whenever its route ID changes.
  useEffect(() => {
    let isMounted = true;

    const loadArticle = async () => {
      try {
        setLoading(true);

        // Retrieve article details from the backend using its ID.
        const data = await articleService.getArticleById(id);

        if (isMounted) {
          // Support both wrapped and directly returned article responses.
          setArticle(data.article || data);
        }
      } catch {
        if (isMounted) {
          // Set the article to null when the request fails.
          setArticle(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadArticle();

    // Prevent state updates if the component unmounts before the request completes.
    return () => {
      isMounted = false;
    };
  }, [id]);

  // Display a loading indicator while the article request is in progress.
  if (loading) {
    return (
      <div className="article-details-page">
        <CategoryBar />
        <div className="container">
          <Loader message="Loading article..." />
        </div>
      </div>
    );
  }

  // Display a fallback message when the article cannot be found.
  if (!article) {
    return (
      <div className="container article-not-found">
        <h2>Article Not Found</h2>
        <p>The article you're looking for doesn't exist.</p>
        <Link to="/" className="read-more">
          <ArrowLeft size={17} /> Back to Home
        </Link>
      </div>
    );
  }

  // Convert article content into an array of paragraphs for rendering.
  const paragraphs = Array.isArray(article.content)
    ? article.content
    : String(article.content || '')
        .split(/\n+/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

  return (
    <div className="article-details-page">
      {/* Display the category navigation bar above the article. */}
      <CategoryBar />

      <div className="container">
        {/* Provide navigation back to the homepage. */}
        <Link to="/" className="article-back-link">
          <ArrowLeft size={17} /> Back to Home
        </Link>

        <article className="article-details">
          <header className="article-header">
            {/* Display the article category, title, and summary. */}
            <span className="news-category">{article.category}</span>

            <h1>{article.title}</h1>

            <p className="article-summary">{article.summary}</p>

            {/* Show article author, publication date, and estimated reading time. */}
            <div className="article-meta">
              <span>
                <UserCircle size={17} /> {article.author || 'NEWS.MEDIA Desk'}
              </span>
              <span>
                <CalendarDays size={16} />{' '}
                {formatPublishedDate(article.publishedAt || article.createdAt)}
              </span>
              <span>
                <Clock size={16} /> {article.readTime || 3} min read
              </span>
            </div>
          </header>

          {/* Display the featured image or a NEWS.MEDIA fallback. */}
          <div className="article-featured-image">
            {article.imageUrl ? (
              <img
                src={article.imageUrl}
                alt={article.title}
                onError={(event) => {
                  // Hide the image if it fails to load and display the fallback text.
                  event.currentTarget.style.display = 'none';
                  if (event.currentTarget.nextElementSibling) {
                    event.currentTarget.nextElementSibling.style.display = 'inline';
                  }
                }}
              />
            ) : null}
            <span style={{ display: article.imageUrl ? 'none' : 'inline' }}>
              NEWS.MEDIA
            </span>
          </div>

          {/* Render the article content as individual paragraphs. */}
          <div className="article-body">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {/* Display publication information and optional original source link. */}
          <div className="article-footer">
            <span>
              Published by NEWS.MEDIA
              {article.sourceUrl && (
                <>
                  {' '}
                  ·{' '}
                  <a
                    href={article.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="read-more"
                    style={{ display: 'inline-flex', marginLeft: '6px' }}
                  >
                    Read Original Source
                  </a>
                </>
              )}
            </span>

            {/* Provide navigation back to the latest news feed. */}
            <Link to="/" className="read-more">
              <ArrowLeft size={16} /> Back to Latest News
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}

export default ArticleDetails;