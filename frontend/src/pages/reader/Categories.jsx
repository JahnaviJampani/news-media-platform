import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import CategoryBar from '../../components/reader/CategoryBar';
import NewsFeed from '../../components/reader/NewsFeed';
import Loader from '../../components/common/Loader';
import articleService from '../../services/articleService';

const categories = [
  {
    name: 'World',
    description:
      'International events, global affairs and developments from around the world.',
    icon: '🌍',
  },
  {
    name: 'India',
    description:
      'National news, government updates and important stories from India.',
    icon: '🇮🇳',
  },
  {
    name: 'Politics',
    description:
      'Political developments, policies, elections and public affairs.',
    icon: '🏛️',
  },
  {
    name: 'Business',
    description: 'Markets, companies, finance, economy and business trends.',
    icon: '📈',
  },
  {
    name: 'Technology',
    description:
      'Technology, artificial intelligence, digital innovation and gadgets.',
    icon: '💻',
  },
  {
    name: 'Science',
    description:
      'Scientific discoveries, research, space and the natural world.',
    icon: '🔬',
  },
  {
    name: 'Sports',
    description:
      'Sports news, tournaments, athletes and major sporting events.',
    icon: '🏆',
  },
  {
    name: 'Entertainment',
    description:
      'Cinema, television, music, celebrities and popular culture.',
    icon: '🎬',
  },
  {
    name: 'Health',
    description: 'Healthcare, wellness, medical research and healthy living.',
    icon: '❤️',
  },
];

function Categories() {
  const [searchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category');

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedCategory) {
      return;
    }

    let isMounted = true;

    const loadCategoryArticles = async () => {
      setLoading(true);
      try {
        const livePromise = articleService
          .getLiveArticles({ category: selectedCategory })
          .catch(() => null);

        const data = await articleService.getAllArticles({
          category: selectedCategory,
          limit: 20,
        });
        if (isMounted) {
          setArticles(data.articles || []);
          setLoading(false);
        }

        const liveResult = await livePromise;
        if (isMounted && liveResult?.inserted > 0) {
          const updated = await articleService.getAllArticles({
            category: selectedCategory,
            limit: 20,
          });
          if (isMounted) {
            setArticles(updated.articles || []);
          }
        }
      } catch {
        if (isMounted) {
          setArticles([]);
          setLoading(false);
        }
      }
    };

    loadCategoryArticles();

    return () => {
      isMounted = false;
    };
  }, [selectedCategory]);

  return (
    <div className="categories-page">
      <CategoryBar />

      <div className="container">
        <section className="categories-header">
          <span className="categories-eyebrow">EXPLORE NEWS</span>
          <h1>News Categories</h1>
          <p>
            Explore stories that matter to you. Choose a category to discover
            news, insights and updates from across the world.
          </p>
        </section>

        {selectedCategory && (
          <>
            <div className="selected-category">
              Showing category: <strong>{selectedCategory}</strong>
            </div>

            {loading ? (
              <Loader message={`Loading ${selectedCategory} articles...`} />
            ) : (
              <NewsFeed
                articles={articles}
                title={`${selectedCategory} News`}
              />
            )}
          </>
        )}

        <section className="categories-grid">
          {categories.map((category) => (
            <Link
              to={`/categories?category=${encodeURIComponent(category.name)}`}
              className={`category-card ${
                selectedCategory === category.name ? 'selected' : ''
              }`}
              key={category.name}
            >
              <div className="category-card-top">
                <span className="category-card-icon">{category.icon}</span>
                <ArrowRight size={19} />
              </div>

              <h2>{category.name}</h2>
              <p>{category.description}</p>

              <span className="category-explore">Explore category</span>
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}

export default Categories;
