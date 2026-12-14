
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';

function NewsCard({ article }) {

  const articleId = article._id || article.id;

  const formattedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    : 'Recently published';

  return (
    <article className="news-card">

      {/* News Image */}
      <Link to={`/article/${articleId}`} className="news-card-image">
        {article.imageUrl ? (
          <img
            src={article.imageUrl}
            alt={article.title}
          />
        ) : (
          <div className="news-image-placeholder">
            NEWS.MEDIA
          </div>
        )}
      </Link>

      {/* News Information */}
      <div className="news-card-content">

        <span className="news-category">
          {article.category || 'General'}
        </span>

        <Link to={`/article/${articleId}`}>
          <h3 className="news-card-title">
            {article.title}
          </h3>
        </Link>

        <p className="news-card-description">
          {article.summary || article.description}
        </p>

        {/* Publishing Information */}
        <div className="news-card-meta">

          <span>{article.author || 'NEWS.MEDIA Desk'}</span>

          <span className="news-meta-divider">•</span>

          <span>{formattedDate}</span>

          {article.readTime && (
            <>
              <span className="news-meta-divider">•</span>
              <span className="news-read-time">
                <Clock size={13} />
                {article.readTime} min read
              </span>
            </>
          )}

        </div>

      </div>

    </article>
  );
}

export default NewsCard;
