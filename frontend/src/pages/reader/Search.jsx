
import { useState } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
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

function Search() {
  const [searchTerm, setSearchTerm] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');

  const handleSearch = (event) => {
    event.preventDefault();
    setSubmittedSearch(searchTerm.trim());
  };

  const filteredArticles = submittedSearch
    ? sampleArticles.filter((article) => {
        const searchableText = [
          article.title,
          article.summary,
          article.category,
          article.author,
        ].join(' ').toLowerCase();

        return searchableText.includes(submittedSearch.toLowerCase());
      })
    : [];

  return (
    <div className="search-page">
      <CategoryBar />

      <div className="container">
        <section className="search-header">
          <span className="search-eyebrow">DISCOVER STORIES</span>
          <h1>Search News</h1>
          <p>Find the stories, topics and updates you're looking for.</p>

          <form className="search-form" onSubmit={handleSearch}>
            <SearchIcon size={21} />

            <input
              type="text"
              placeholder="Search articles, topics or categories..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            {searchTerm && (
              <button
                type="button"
                className="search-clear"
                onClick={() => {
                  setSearchTerm('');
                  setSubmittedSearch('');
                }}
                aria-label="Clear search"
              >
                <X size={18} />
              </button>
            )}

            <button type="submit" className="search-submit">
              Search
            </button>
          </form>
        </section>

        {submittedSearch ? (
          <>
            <div className="search-results-heading">
              <h2>Search Results</h2>
              <span>
                {filteredArticles.length} results for "{submittedSearch}"
              </span>
            </div>

            <NewsFeed
              articles={filteredArticles}
              title="Matching Articles"
            />
          </>
        ) : (
          <div className="search-empty">
            <SearchIcon size={35} />
            <h2>What are you looking for?</h2>
            <p>Enter a keyword above to discover relevant news articles.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Search;
