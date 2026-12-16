import { useState } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import CategoryBar from '../../components/reader/CategoryBar';
import NewsFeed from '../../components/reader/NewsFeed';
import Loader from '../../components/common/Loader';
import articleService from '../../services/articleService';

function Search() {
  const [searchTerm, setSearchTerm] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (event) => {
    event.preventDefault();
    const query = searchTerm.trim();
    setSubmittedSearch(query);

    if (!query) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      await articleService.getLiveArticles({ q: query }).catch(() => null);
      const data = await articleService.getAllArticles({
        q: query,
        limit: 20,
      });
      setResults(data.articles || []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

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
                  setResults([]);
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
                {results.length} results for "{submittedSearch}"
              </span>
            </div>

            {loading ? (
              <Loader message="Searching articles..." />
            ) : (
              <NewsFeed articles={results} title="Matching Articles" />
            )}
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
