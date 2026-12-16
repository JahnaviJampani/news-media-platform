import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  Film,
  Flag,
  Globe,
  HeartPulse,
  Landmark,
  Microscope,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import CategoryBar from '../../components/reader/CategoryBar';
import NewsFeed from '../../components/reader/NewsFeed';
import Loader from '../../components/common/Loader';
import articleService from '../../services/articleService';

const categories = [
  {
    name: 'World',
    description:
      'International events, global affairs and developments from around the world.',
    Icon: Globe,
    accent: '#2864A0',
    bg: '#EAF2FB',
  },
  {
    name: 'India',
    description:
      'National news, government updates and important stories from India.',
    Icon: Flag,
    accent: '#C83E4D',
    bg: '#FCECEE',
  },
  {
    name: 'Politics',
    description:
      'Political developments, policies, elections and public affairs.',
    Icon: Landmark,
    accent: '#4F46E5',
    bg: '#EEF2FF',
  },
  {
    name: 'Business',
    description: 'Markets, companies, finance, economy and business trends.',
    Icon: TrendingUp,
    accent: '#1E7E55',
    bg: '#E8F7F0',
  },
  {
    name: 'Technology',
    description:
      'Technology, artificial intelligence, digital innovation and gadgets.',
    Icon: Cpu,
    accent: '#0284C7',
    bg: '#E6F6FE',
  },
  {
    name: 'Science',
    description:
      'Scientific discoveries, research, space and the natural world.',
    Icon: Microscope,
    accent: '#7C3AED',
    bg: '#F3EEFF',
  },
  {
    name: 'Sports',
    description:
      'Sports news, tournaments, athletes and major sporting events.',
    Icon: Trophy,
    accent: '#D97706',
    bg: '#FEF4E6',
  },
  {
    name: 'Entertainment',
    description:
      'Cinema, television, music, celebrities and popular culture.',
    Icon: Film,
    accent: '#DB2777',
    bg: '#FCEBF4',
  },
  {
    name: 'Health',
    description: 'Healthcare, wellness, medical research and healthy living.',
    Icon: HeartPulse,
    accent: '#DC2626',
    bg: '#FEECEC',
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
          {categories.map((category) => {
            const IconComponent = category.Icon;
            return (
              <Link
                to={`/categories?category=${encodeURIComponent(category.name)}`}
                className={`category-card ${
                  selectedCategory === category.name ? 'selected' : ''
                }`}
                style={{
                  '--cat-accent': category.accent,
                  '--cat-bg': category.bg,
                }}
                key={category.name}
              >
                <div className="category-card-top">
                  <span className="category-card-icon">
                    <IconComponent size={22} />
                  </span>
                  <span className="category-card-arrow">
                    <ArrowRight size={17} />
                  </span>
                </div>

                <h2>{category.name}</h2>
                <p>{category.description}</p>

                <span className="category-explore">
                  Explore category <ArrowRight size={14} />
                </span>
              </Link>
            );
          })}
        </section>
      </div>
    </div>
  );
}

export default Categories;
