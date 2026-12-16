
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import CategoryBar from '../../components/reader/CategoryBar';
import NewsFeed from '../../components/reader/NewsFeed';
import Loader from '../../components/common/Loader';
import articleService from '../../services/articleService';

function formatDate(dateValue) {
  if (!dateValue) return 'Recently published';

  return new Date(dateValue).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function SideStory({ article }) {
  const articleId = article._id || article.id;

  return (
    <article className="home-side-story">
      <Link to={`/article/${articleId}`} className="home-side-image">
        {article.imageUrl ? (
          <img
            src={article.imageUrl}
            alt={article.title}
            onError={(event) => {
              event.currentTarget.style.display = 'none';
              event.currentTarget.nextElementSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <span
          className="home-image-placeholder"
          style={{ display: article.imageUrl ? 'none' : 'flex' }}
        >
          NEWS.MEDIA
        </span>
      </Link>

      <div className="home-side-content">
        <span className="home-story-category">
          {article.category || 'General'}
        </span>

        <Link to={`/article/${articleId}`}>
          <h3>{article.title}</h3>
        </Link>

        <span className="home-story-date">
          {formatDate(article.publishedAt)}
        </span>
      </div>
    </article>
  );
}

function FeaturedStoryCard({ article }) {
  const articleId = article._id || article.id;

  return (
    <article className="home-featured-card">
      <Link to={`/article/${articleId}`} className="home-featured-card-image">
        {article.imageUrl ? (
          <img
            src={article.imageUrl}
            alt={article.title}
            onError={(event) => {
              event.currentTarget.style.display = 'none';
              event.currentTarget.nextElementSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <span
          className="home-image-placeholder"
          style={{ display: article.imageUrl ? 'none' : 'flex' }}
        >
          NEWS.MEDIA
        </span>
      </Link>

      <div className="home-featured-card-content">
        <span className="home-story-category">
          {article.category || 'General'}
        </span>

        <Link to={`/article/${articleId}`}>
          <h3>{article.title}</h3>
        </Link>

        <p>
          {article.summary ||
            article.description ||
            'Read the latest updates and developments in this story.'}
        </p>

        <span className="home-story-date">
          {formatDate(article.publishedAt)}
          {article.readTime ? `  •  ${article.readTime} min read` : ''}
        </span>
      </div>
    </article>
  );
}

function Home() {
  const [articles, setArticles] = useState([]);
  const [trendingArticles, setTrendingArticles] = useState([]);
  const [featuredArticle, setFeaturedArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadHomeFeed = async () => {
      try {
        setLoading(true);
        setError('');

        const livePromise = articleService.getLiveArticles().catch(() => null);

        const [latestData, trendingData, featuredData] = await Promise.all([
          articleService.getAllArticles({ sort: 'latest', limit: 30 }),
          articleService.getAllArticles({ sort: 'trending', limit: 6 }),
          articleService.getAllArticles({ featured: true, limit: 1 }),
        ]);

        if (!isMounted) return;

        const latestList = latestData.articles || [];
        const trendingList = trendingData.articles || [];
        const featuredList = featuredData.articles || [];

        setArticles(latestList);
        setTrendingArticles(trendingList);
        setFeaturedArticle(featuredList[0] || latestList[0] || null);
        setLoading(false);

        const liveResult = await livePromise;
        if (isMounted && liveResult?.inserted > 0) {
          const updatedLatest = await articleService.getAllArticles({
            sort: 'latest',
            limit: 30,
          });
          if (isMounted) {
            setArticles(updatedLatest.articles || []);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || 'Unable to load news articles.'
          );
          setLoading(false);
        }
      }
    };

    loadHomeFeed();

    return () => {
      isMounted = false;
    };
  }, []);

  const technologyArticles = articles.filter(
    (article) =>
      article.category === 'Technology' || article.category === 'Science'
  );

  const businessPoliticsArticles = articles.filter(
    (article) =>
      article.category === 'India' ||
      article.category === 'Business' ||
      article.category === 'Politics'
  );

  const lifestyleArticles = articles.filter(
    (article) =>
      article.category === 'Sports' ||
      article.category === 'Health' ||
      article.category === 'Entertainment'
  );

  const featuredId = featuredArticle?._id || featuredArticle?.id;

  const otherArticles = articles.filter(
    (article) => (article._id || article.id) !== featuredId
  );

  const rightStories = trendingArticles
    .filter((article) => (article._id || article.id) !== featuredId)
    .slice(0, 4);

  const featuredCards = otherArticles.slice(0, 4);

  return (
    <div className="home-page">
      <div className="container">
        {loading ? (
          <Loader message="Loading latest news..." />
        ) : error ? (
          <div className="news-feed-empty">
            <p>{error}</p>
          </div>
        ) : (
          <>
            {/* Main breaking-news hero */}
            <section className="home-hero">

              <div className="home-hero-intro">
                <span className="home-hero-eyebrow">NEWS.MEDIA • TOP STORIES</span>

                <h1>Breaking News &amp; Timely Updates</h1>

                <div className="home-hero-accent" />

                <p>
                  Stay informed with the latest headlines, expert analysis,
                  and real-time updates from around the globe.
                </p>

                <a href="#featured-articles" className="home-hero-button">
                  Read Latest News
                  <ArrowRight size={16} />
                </a>
              </div>

              <div className="home-hero-feature">
                {featuredArticle && (
                  <article className="home-hero-main-story">
                    <Link
                      to={`/article/${featuredId}`}
                      className="home-hero-main-image"
                    >
                      {featuredArticle.imageUrl ? (
                        <img
                          src={featuredArticle.imageUrl}
                          alt={featuredArticle.title}
                          onError={(event) => {
                            event.currentTarget.style.display = 'none';
                            event.currentTarget.nextElementSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}

                      <span
                        className="home-image-placeholder"
                        style={{
                          display: featuredArticle.imageUrl ? 'none' : 'flex',
                        }}
                      >
                        NEWS.MEDIA
                      </span>
                    </Link>

                    <div className="home-hero-main-content">
                      <span className="home-top-story-label">TOP STORY</span>

                      <span className="home-story-category">
                        {featuredArticle.category || 'Featured Story'}
                      </span>

                      <Link to={`/article/${featuredId}`}>
                        <h2>{featuredArticle.title}</h2>
                      </Link>

                      <p>
                        {featuredArticle.summary ||
                          featuredArticle.description ||
                          'Read the latest developments in this important story.'}
                      </p>

                      <div className="home-hero-meta">
                        <span>{formatDate(featuredArticle.publishedAt)}</span>
                        <span>•</span>
                        <span>
                          <Clock size={13} />
                          {featuredArticle.readTime || 3} min read
                        </span>
                      </div>
                    </div>
                  </article>
                )}
              </div>

              <div className="home-hero-trending">
                {rightStories.length > 0 ? (
                  rightStories.map((article) => (
                    <SideStory
                      key={article._id || article.id}
                      article={article}
                    />
                  ))
                ) : (
                  <p className="home-no-stories">
                    No trending stories available right now.
                  </p>
                )}
              </div>

            </section>

            {/* Category navigation below the hero */}
            <CategoryBar />

            {/* Featured article cards */}
            <section className="home-featured-section" id="featured-articles">
              <div className="home-section-heading">
                <h2>Featured Articles</h2>
                <Link to="/categories">
                  View All <ArrowRight size={15} />
                </Link>
              </div>

              {featuredCards.length > 0 ? (
                <div className="home-featured-grid">
                  {featuredCards.map((article) => (
                    <FeaturedStoryCard
                      key={article._id || article.id}
                      article={article}
                    />
                  ))}
                </div>
              ) : (
                <p className="home-no-stories">
                  No additional articles available right now.
                </p>
              )}
            </section>

            <NewsFeed articles={articles} title="Latest News" />

            <NewsFeed articles={trendingArticles} title="Trending News" />

            <NewsFeed
              articles={technologyArticles}
              title="Technology & Science"
            />

            <NewsFeed
              articles={businessPoliticsArticles}
              title="Politics, India & Business"
            />

            <NewsFeed
              articles={lifestyleArticles}
              title="Sports, Entertainment & Health"
            />
          </>
        )}
      </div>
    </div>
  );
}

export default Home;
