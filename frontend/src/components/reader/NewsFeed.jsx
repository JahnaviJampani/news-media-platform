
import NewsCard from './NewsCard';

function NewsFeed({ articles = [], title = 'Latest News' }) {
  return (
    <section className="news-feed">

      <div className="news-feed-heading">
        <h2>{title}</h2>
        <span>{articles.length} Articles</span>
      </div>

      {articles.length > 0 ? (

        <div className="news-feed-grid">
          {articles.map((article) => (
            <NewsCard
              key={article._id || article.id}
              article={article}
            />
          ))}
        </div>

      ) : (

        <div className="news-feed-empty">
          <p>No news articles available right now.</p>
        </div>

      )}

    </section>
  );
}

export default NewsFeed;
