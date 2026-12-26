import { useState } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import CategoryBar from '../../components/reader/CategoryBar';
import NewsFeed from '../../components/reader/NewsFeed';
import Loader from '../../components/common/Loader';
import articleService from '../../services/articleService';

function Search() {
  // Store the search input, submitted query, results, and loading status.
  const [searchTerm, setSearchTerm] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  // Handle search form submission and retrieve matching articles.
  const handleSearch = async (event) => {
    event.preventDefault();

    // Remove leading and trailing spaces from the search query.
    const query = searchTerm.trim();
    setSubmittedSearch(query);

    // Clear previous results when the search input is empty.
    if (!query) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);

      // Fetch matching live news before retrieving the article search results.
      // Ignore live-news errors so the regular search can still proceed.
      await articleService.getLiveArticles({ q: query }).catch(() => null);

      // Retrieve articles matching the submitted search query.
      const data = await articleService.getAllArticles({
        q: query,
        limit: 20,
      });

      // Update the results list with the articles returned by the backend.
      setResults(data.articles || []);
    } catch {
      // Clear the results if the search request fails.
      setResults([]);
    } finally {
      // Restore the search interface after the request completes.
      setLoading(false);
    }
  };

  return (
    <div className="search-page">
      {/* Display the shared category navigation bar. */}
      <CategoryBar />

      <div className="container">
        {/* Introduce the news search feature and provide the search form. */}
        <section className="search-header">
          <span className="search-eyebrow">DISCOVER STORIES</span>
          <h1>Search News</h1>
          <p>Find the stories, topics and updates you're looking for.</p>

          <form className="search-form" onSubmit={handleSearch}>
            <SearchIcon size={21} />

            {/* Controlled input for entering article keywords or topics. */}
            <input
              type="text"
              placeholder="Search articles, topics or categories..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            {/* Display a clear button when the search input contains text. */}
            {searchTerm && (
              <button
                type="button"
                className="search-clear"
                onClick={() => {
                  // Reset the input, submitted query, and previous results.
                  setSearchTerm('');
                  setSubmittedSearch('');
                  setResults([]);
                }}
                aria-label="Clear search"
              >
                <X size={18} />
              </button>
            )}

            {/* Submit the search query. */}
            <button type="submit" className="search-submit">
              Search
            </button>
          </form>
        </section>

        {/* Display search results after a query has been submitted. */}
        {submittedSearch ? (
          <>
            <div className="search-results-heading">
              <h2>Search Results</h2>
              <span>
                {results.length} results for "{submittedSearch}"
              </span>
            </div>

            {/* Show a loading indicator or the matching article feed. */}
            {loading ? (
              <Loader message="Searching articles..." />
            ) : (
              <NewsFeed articles={results} title="Matching Articles" />
            )}
          </>
        ) : (
          // Display an introductory message before the user performs a search.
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