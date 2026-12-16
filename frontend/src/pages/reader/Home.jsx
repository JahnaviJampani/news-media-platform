import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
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

  return (
    <div className="home-page">
      <CategoryBar />

      <div className="container">
        {loading ? (
          <Loader message="Loading latest news..." />
        ) : error ? (
          <div className="news-feed-empty">
            <p>{error}</p>
          </div>
        ) : (
          <>
            {featuredArticle && (
              <section className="featured-section">
                <div className="featured-heading">
                  <h2>Editor's Pick</h2>
                </div>

                <article className="featured-article">
                  <div className="featured-image">
                    {featuredArticle.imageUrl ? (
                      <img
                        src={featuredArticle.imageUrl}
                        alt={featuredArticle.title}
                      />
                    ) : (
                      <span>NEWS.MEDIA</span>
                    )}
                  </div>

                  <div className="featured-content">
                    <span className="news-category">FEATURED STORY</span>

                    <h2>{featuredArticle.title}</h2>

                    <p>{featuredArticle.summary}</p>

                    <div className="featured-meta">
                      {featuredArticle.author || 'NEWS.MEDIA Desk'} ·{' '}
                      {formatDate(featuredArticle.publishedAt)} ·{' '}
                      {featuredArticle.readTime || 3} min read
                    </div>

                    <Link
                      to={`/article/${featuredId}`}
                      className="read-more"
                    >
                      Read Full Story <ArrowRight size={17} />
                    </Link>
                  </div>
                </article>
              </section>
            )}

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
