import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import CategoryBar from '../../components/reader/CategoryBar';
import NewsFeed from '../../components/reader/NewsFeed';
import Loader from '../../components/common/Loader';
import articleService from '../../services/articleService';

// Format publication dates using the Indian date format.
function formatDate(dateValue) {
  if (!dateValue) return 'Recently published';

  return new Date(dateValue).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// Hide broken article images and display the fallback placeholder.
function handleImageError(event) {
  event.currentTarget.style.display = 'none';
  if (event.currentTarget.nextElementSibling) {
    event.currentTarget.nextElementSibling.style.display = 'flex';
  }
}

// Display a compact article card for trending stories in the hero section.
function SideStory({ article }) {
  // Support both MongoDB document IDs and regular article IDs.
  const articleId = article._id || article.id;

  return (
    <article className="home-side-story">
      <Link to={`/article/${articleId}`} className="home-side-image">
        {article.imageUrl ? (
          <img
            src={article.imageUrl}
            alt={article.title}
            onError={handleImageError}
          />
        ) : null}

        {/* Display a fallback when the article has no image. */}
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

        {/* Navigate to the complete article when its title is selected. */}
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

// Display an article card with its image, category, summary, and publication details.
function FeaturedStoryCard({ article }) {
  const articleId = article._id || article.id;

  return (
    <article className="home-featured-card">
      <Link to={`/article/${articleId}`} className="home-featured-card-image">
        {article.imageUrl ? (
          <img
            src={article.imageUrl}
            alt={article.title}
            onError={handleImageError}
          />
        ) : null}

        {/* Show a placeholder when the article image is unavailable. */}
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

        {/* Use the available summary or description, with a fallback message. */}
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
  // Store the latest, trending, and featured article data.
  const [articles, setArticles] = useState([]);
  const [trendingArticles, setTrendingArticles] = useState([]);
  const [featuredArticle, setFeaturedArticle] = useState(null);

  // Manage the homepage loading state and API error message.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch homepage article sections when the component first loads.
  useEffect(() => {
    let isMounted = true;

    const loadHomeFeed = async () => {
      try {
        setLoading(true);
        setError('');

        // Fetch live news in parallel with the regular homepage requests.
        // Handle live-news errors separately so the main feed can still load.
        const livePromise = articleService.getLiveArticles().catch(() => null);

        // Retrieve latest, trending, and featured articles simultaneously.
        const [latestData, trendingData, featuredData] = await Promise.all([
          articleService.getAllArticles({ sort: 'latest', limit: 30 }),
          articleService.getAllArticles({ sort: 'trending', limit: 6 }),
          articleService.getAllArticles({ featured: true, limit: 1 }),
        ]);

        // Stop processing if the component has already unmounted.
        if (!isMounted) return;

        // Extract article lists from the API responses.
        const latestList = latestData.articles || [];
        const trendingList = trendingData.articles || [];
        const featuredList = featuredData.articles || [];

        // Update homepage sections with the fetched article data.
        setArticles(latestList);
        setTrendingArticles(trendingList);

        // Use the featured article or fall back to the latest article.
        setFeaturedArticle(featuredList[0] || latestList[0] || null);

        setLoading(false);

        // Check whether the live-news request inserted any new articles.
        const liveResult = await livePromise;
        if (isMounted && liveResult?.inserted > 0) {
          // Refresh the latest news feed when new live articles are available.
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
          // Display the backend error message or a fallback message.
          setError(
            err.response?.data?.message || 'Unable to load news articles.'
          );
          setLoading(false);
        }
      }
    };

    loadHomeFeed();

    // Prevent state updates after the homepage component unmounts.
    return () => {
      isMounted = false;
    };
  }, []);

  // Group technology and science articles for their respective homepage section.
  const technologyArticles = articles.filter(
    (article) =>
      article.category === 'Technology' || article.category === 'Science'
  );

  // Collect India, business, and politics articles into one section.
  const businessPoliticsArticles = articles.filter(
    (article) =>
      article.category === 'India' ||
      article.category === 'Business' ||
      article.category === 'Politics'
  );

  // Group sports, health, and entertainment articles together.
  const lifestyleArticles = articles.filter(
    (article) =>
      article.category === 'Sports' ||
      article.category === 'Health' ||
      article.category === 'Entertainment'
  );

  // Retrieve the ID of the main featured article.
  const featuredId = featuredArticle?._id || featuredArticle?.id;

  // Exclude the main featured article from the remaining article collections.
  const otherArticles = articles.filter(
    (article) => (article._id || article.id) !== featuredId
  );

  // Select up to four trending stories, excluding the main featured article.
  const rightStories = trendingArticles
    .filter((article) => (article._id || article.id) !== featuredId)
    .slice(0, 4);

  // Select up to four additional articles for the featured articles grid.
  const featuredCards = otherArticles.slice(0, 4);

  return (
    <div className="home-page">
      <div className="container">
        {/* Display loading or error feedback before rendering homepage content. */}
        {loading ? (
          <Loader message="Loading latest news..." />
        ) : error ? (
          <div className="news-feed-empty">
            <p>{error}</p>
          </div>
        ) : (
          <>
            {/* Main homepage hero section containing the top story and trending articles. */}
            <section className="home-hero">

              {/* Introduce NEWS.MEDIA and provide navigation to the latest articles. */}
              <div className="home-hero-intro">
                <span className="home-hero-eyebrow">NEWS.MEDIA • TOP STORIES</span>

                <h1>Breaking News &amp; Timely Updates</h1>

                <div className="home-hero-accent" />

                <p>
                  Stay informed with the latest headlines, expert analysis,
                  and real-time updates from around the globe.
                </p>

                {/* Navigate to the featured articles section on the same page. */}
                <a href="#featured-articles" className="home-hero-button">
                  Read Latest News
                  <ArrowRight size={16} />
                </a>
              </div>

              {/* Display the main featured article when one is available. */}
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
                          onError={handleImageError}
                        />
                      ) : null}

                      {/* Display a fallback if the featured image is unavailable. */}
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

                      {/* Open the full article from its featured headline. */}
                      <Link to={`/article/${featuredId}`}>
                        <h2>{featuredArticle.title}</h2>
                      </Link>

                      {/* Display the article summary or its fallback description. */}
                      <p>
                        {featuredArticle.summary ||
                          featuredArticle.description ||
                          'Read the latest developments in this important story.'}
                      </p>

                      {/* Show the publication date and estimated reading time. */}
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

              {/* Display trending stories alongside the main featured article. */}
              <div className="home-hero-trending">
                {rightStories.length > 0 ? (
                  rightStories.map((article) => (
                    <SideStory
                      key={article._id || article.id}
                      article={article}
                    />
                  ))
                ) : (
                  // Show a fallback message when no trending stories are available.
                  <p className="home-no-stories">
                    No trending stories available right now.
                  </p>
                )}
              </div>

            </section>

            {/* Display the shared category navigation bar. */}
            <CategoryBar />

            {/* Show additional featured articles in a card-based grid. */}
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
                // Display a message when no additional featured articles exist.
                <p className="home-no-stories">
                  No additional articles available right now.
                </p>
              )}
            </section>

            {/* Display the complete latest and trending news feeds. */}
            <NewsFeed articles={articles} title="Latest News" />

            <NewsFeed articles={trendingArticles} title="Trending News" />

            {/* Display articles grouped by their respective news categories. */}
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