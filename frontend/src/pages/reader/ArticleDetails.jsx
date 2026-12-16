import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock, ArrowLeft, UserCircle, CalendarDays } from 'lucide-react';
import CategoryBar from '../../components/reader/CategoryBar';
import Loader from '../../components/common/Loader';
import articleService from '../../services/articleService';

function formatPublishedDate(dateValue) {
  if (!dateValue) return 'Recently published';
  return new Date(dateValue).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function ArticleDetails() {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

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

  const paragraphs = Array.isArray(article.content)
    ? article.content
    : String(article.content || '')
        .split(/\n+/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

  return (
    <div className="article-details-page">
      <CategoryBar />

      <div className="container">
        <Link to="/" className="article-back-link">
          <ArrowLeft size={17} /> Back to Home
        </Link>

        <article className="article-details">
          <header className="article-header">
            <span className="news-category">{article.category}</span>

            <h1>{article.title}</h1>

            <p className="article-summary">{article.summary}</p>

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

          <div className="article-featured-image">
            {article.imageUrl ? (
              <img
                src={article.imageUrl}
                alt={article.title}
                onError={(event) => {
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

          <div className="article-body">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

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
