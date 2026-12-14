
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import CategoryBar from '../../components/reader/CategoryBar';
import NewsFeed from '../../components/reader/NewsFeed';

const sampleArticles = [
  {
    id: 'sample-1',
    category: 'Technology',
    title: 'How Artificial Intelligence Is Changing the Way We Work',
    summary: 'Explore how emerging technologies are influencing workplaces, industries and everyday tasks.',
    author: 'Technology Desk',
    publishedAt: '2026-12-14',
    readTime: 5,
  },
  {
    id: 'sample-2',
    category: 'Business',
    title: 'The Changing Landscape of Small Businesses',
    summary: 'A look at how small businesses are adapting to an increasingly digital economy.',
    author: 'Business Desk',
    publishedAt: '2026-12-14',
    readTime: 4,
  },
  {
    id: 'sample-3',
    category: 'Science',
    title: 'Why Scientific Research Matters for Everyday Life',
    summary: 'Discover how research and innovation can contribute to a better-informed society.',
    author: 'Science Desk',
    publishedAt: '2026-12-14',
    readTime: 6,
  },
  {
    id: 'sample-4',
    category: 'India',
    title: 'Understanding the Growth of Digital Services in India',
    summary: 'An overview of digital services and their growing role in everyday activities.',
    author: 'India Desk',
    publishedAt: '2026-12-14',
    readTime: 4,
  },
  {
    id: 'sample-5',
    category: 'Sports',
    title: 'How Technology Is Transforming Modern Sports',
    summary: 'From performance analysis to fan experiences, technology is changing the sporting world.',
    author: 'Sports Desk',
    publishedAt: '2026-12-14',
    readTime: 3,
  },
  {
    id: 'sample-6',
    category: 'Health',
    title: 'Building Healthy Habits in a Busy World',
    summary: 'Simple ideas for making healthier everyday choices and maintaining a balanced routine.',
    author: 'Health Desk',
    publishedAt: '2026-12-14',
    readTime: 5,
  },
];

function Home() {
  const featuredArticle = {
    id: 'featured-sample',
    title: 'The Future of Digital Innovation: Ideas Shaping Tomorrow',
    summary: 'Technology, research and new ideas continue to influence how people live, work and connect. Explore the developments shaping our changing world.',
    author: 'NEWS.MEDIA Editorial Team',
    readTime: 7,
  };

  const technologyArticles = sampleArticles.filter(
    (article) => article.category === 'Technology' || article.category === 'Science'
  );

  const indiaArticles = sampleArticles.filter(
    (article) => article.category === 'India' || article.category === 'Business'
  );

  const lifestyleArticles = sampleArticles.filter(
    (article) => article.category === 'Sports' || article.category === 'Health'
  );

  return (
    <div className="home-page">
      <CategoryBar />

      <div className="container">

        <section className="featured-section">
          <div className="featured-heading">
            <h2>Editor's Pick</h2>
          </div>

          <article className="featured-article">
            <div className="featured-image">
              <span>NEWS.MEDIA</span>
            </div>

            <div className="featured-content">
              <span className="news-category">FEATURED STORY</span>

              <h2>{featuredArticle.title}</h2>

              <p>{featuredArticle.summary}</p>

              <div className="featured-meta">
                {featuredArticle.author} · 14 Dec 2026 · {featuredArticle.readTime} min read
              </div>

              <Link
                to={`/article/${featuredArticle.id}`}
                className="read-more"
              >
                Read Full Story <ArrowRight size={17} />
              </Link>
            </div>
          </article>
        </section>

        <NewsFeed articles={sampleArticles} title="Latest News" />

        <NewsFeed articles={technologyArticles} title="Technology & Science" />

        <NewsFeed articles={indiaArticles} title="India & Business" />

        <NewsFeed articles={lifestyleArticles} title="Sports & Health" />

      </div>
    </div>
  );
}

export default Home;
