
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Filter,
  RefreshCw,
} from 'lucide-react';
import Loader from '../../components/common/Loader';
import articleService from '../../services/articleService';

// Formats article dates in the Indian date format.
// Returns an em dash when no date is available.
function formatShortDate(dateValue) {
  if (!dateValue) return '—';

  return new Date(dateValue).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function ManageArticles() {
  // Stores all articles retrieved from the backend.
  const [articles, setArticles] = useState([]);

  // Tracks the loading state while fetching articles.
  const [loading, setLoading] = useState(true);

  // Tracks whether the live news synchronization process is running.
  const [syncing, setSyncing] = useState(false);

  // Stores error messages from failed API operations.
  const [error, setError] = useState('');

  // Stores the success message after live news synchronization.
  const [syncMessage, setSyncMessage] = useState('');

  // Stores the text entered in the article search field.
  const [searchTerm, setSearchTerm] = useState('');

  // Stores the selected category filter.
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Stores the selected publication status filter.
  const [statusFilter, setStatusFilter] = useState('All');

  // Fetches the article list when the component mounts.
  useEffect(() => {
    // Prevents state updates if the component unmounts before the request finishes.
    let isMounted = true;

    const loadArticles = async () => {
      try {
        setLoading(true);
        setError('');

        // Retrieves up to 50 articles from the admin API.
        const data = await articleService.getAdminArticles({ limit: 50 });

        // Updates the article list only if the component is still mounted.
        if (isMounted) {
          setArticles(data.articles || []);
        }
      } catch (err) {
        // Displays the backend error message or a fallback message.
        if (isMounted) {
          setError(
            err.response?.data?.message || 'Unable to load articles.'
          );
        }
      } finally {
        // Stops the loading indicator after the request completes.
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Initiates the article fetching process.
    loadArticles();

    // Cleanup function prevents state updates after component unmounting.
    return () => {
      isMounted = false;
    };
  }, []);

  // Filters articles based on the search term, selected category and status.
  const filteredArticles = articles.filter((article) => {
    // Checks whether the article title contains the entered search text.
    const matchesSearch = article.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    // Checks whether the article matches the selected category.
    const matchesCategory =
      categoryFilter === 'All' || article.category === categoryFilter;

    // Checks whether the article matches the selected publication status.
    const matchesStatus =
      statusFilter === 'All' || article.status === statusFilter;

    // Includes articles that satisfy all three filter conditions.
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Toggles an article's publication status between Published and Draft.
  const handleTogglePublish = async (article) => {
    // Supports both MongoDB document IDs and regular IDs.
    const articleId = article._id || article.id;

    // Determines the next publication status.
    const nextStatus =
      article.status === 'Published' ? 'Draft' : 'Published';

    try {
      // Sends the updated publication status to the backend.
      const data = await articleService.publishArticle(articleId, nextStatus);

      // Extracts the updated article from the API response.
      const updated = data.article || data;

      // Replaces the updated article in the existing article list.
      setArticles((previousArticles) =>
        previousArticles.map((item) =>
          (item._id || item.id) === articleId ? updated : item
        )
      );
    } catch (err) {
      // Displays an error if the publication status update fails.
      setError(
        err.response?.data?.message || 'Unable to update publication status.'
      );
    }
  };

  // Fetches the latest live news and refreshes the article list.
  const handleSyncLiveNews = async () => {
    try {
      // Enables the syncing state and clears previous messages.
      setSyncing(true);
      setError('');
      setSyncMessage('');

      // Passes the selected category to the sync API when a category is selected.
      const syncPayload =
        categoryFilter !== 'All' ? { category: categoryFilter } : {};

      // Requests synchronization of live news from the external news source.
      const syncResult = await articleService.syncLiveNews(syncPayload);

      // Fetches the updated article list after synchronization.
      const refreshed = await articleService.getAdminArticles({ limit: 50 });

      // Updates the displayed articles with the refreshed data.
      setArticles(refreshed.articles || []);

      // Displays the success message returned by the synchronization API.
      setSyncMessage(syncResult.message || 'Live news synced successfully.');
    } catch (err) {
      // Displays an error if synchronization or article refreshing fails.
      setError(
        err.response?.data?.message || 'Unable to sync live news right now.'
      );
    } finally {
      // Resets the syncing state regardless of success or failure.
      setSyncing(false);
    }
  };

  // Deletes an article after receiving confirmation from the admin.
  const handleDelete = async (id) => {
    // Requests confirmation before permanently deleting the selected article.
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this article?'
    );

    // Stops the deletion process if the admin cancels.
    if (!confirmDelete) return;

    try {
      // Sends the article ID to the backend deletion API.
      await articleService.deleteArticle(id);

      // Removes the deleted article from the displayed list.
      setArticles((previousArticles) =>
        previousArticles.filter(
          (article) => (article._id || article.id) !== id
        )
      );
    } catch (err) {
      // Displays an error if the deletion request fails.
      setError(err.response?.data?.message || 'Unable to delete article.');
    }
  };

  return (
    <div className="manage-articles-page">
      {/* Page heading and shortcuts for syncing news and creating articles. */}
      <div className="manage-articles-heading">
        <div>
          <span className="dashboard-eyebrow">CONTENT MANAGEMENT</span>
          <h1>Manage Articles</h1>
          <p>View, search, edit and manage your news articles.</p>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {/* Triggers live news synchronization and prevents repeated clicks while syncing. */}
          <button
            type="button"
            className="dashboard-create-button"
            style={{ border: 'none' }}
            onClick={handleSyncLiveNews}
            disabled={syncing}
          >
            <RefreshCw size={18} />
            {syncing ? 'Syncing...' : 'Sync Live News'}
          </button>

          {/* Navigates to the article creation page. */}
          <Link to="/admin/create" className="dashboard-create-button">
            <Plus size={18} />
            Create Article
          </Link>
        </div>
      </div>

      {/* Displays synchronization success and API error messages when available. */}
      {syncMessage && (
        <div className="create-article-message">{syncMessage}</div>
      )}
      {error && <p className="auth-error">{error}</p>}

      {/* Displays a loader while the article list is being fetched. */}
      {loading ? (
        <Loader message="Loading articles..." />
      ) : (
        <>
          {/* Displays the total number of articles grouped by publication status. */}
          <div className="articles-overview">
            <div>
              <span>Total Articles</span>
              <h2>{articles.length}</h2>
            </div>

            <div>
              <span>Published</span>
              <h2>
                {
                  articles.filter((article) => article.status === 'Published')
                    .length
                }
              </h2>
            </div>

            <div>
              <span>Drafts</span>
              <h2>
                {
                  articles.filter((article) => article.status === 'Draft')
                    .length
                }
              </h2>
            </div>
          </div>

          {/* Main panel containing article search, filters and management table. */}
          <section className="articles-management-panel">
            <div className="articles-panel-heading">
              <div>
                <h2>All Articles</h2>
                <p>Manage your platform's published and unpublished content.</p>
              </div>

              {/* Displays the number of articles matching the current filters. */}
              <span>{filteredArticles.length} Results</span>
            </div>

            {/* Search and filter controls for narrowing down the article list. */}
            <div className="articles-filters">
              {/* Search input filters articles by title. */}
              <div className="articles-search">
                <Search size={19} />
                <input
                  type="text"
                  placeholder="Search article titles..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </div>

              {/* Category dropdown filters articles by their assigned category. */}
              <div className="articles-filter-select">
                <Filter size={17} />
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  aria-label="Filter by category"
                >
                  <option value="All">All Categories</option>
                  <option value="World">World</option>
                  <option value="India">India</option>
                  <option value="Politics">Politics</option>
                  <option value="Business">Business</option>
                  <option value="Technology">Technology</option>
                  <option value="Science">Science</option>
                  <option value="Sports">Sports</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Health">Health</option>
                </select>
              </div>

              {/* Status dropdown filters articles by publication status. */}
              <select
                className="articles-status-filter"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter by publication status"
              >
                <option value="All">All Statuses</option>
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>

            {/* Displays the filtered articles in a table format. */}
            <div className="articles-table-wrapper">
              <table className="articles-table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Category</th>
                    <th>Author</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {/* Renders matching articles or an empty-state message. */}
                  {filteredArticles.length > 0 ? (
                    filteredArticles.map((article) => {
                      // Retrieves the article's unique identifier.
                      const articleId = article._id || article.id;

                      return (
                        <tr key={articleId}>
                          <td className="articles-table-title">
                            {article.title}
                          </td>

                          <td>{article.category}</td>
                          <td>{article.author}</td>

                          {/* Allows the admin to toggle the article's publication status. */}
                          <td>
                            <button
                              type="button"
                              onClick={() => handleTogglePublish(article)}
                              title="Click to toggle Published / Draft"
                              className={`article-status ${
                                article.status === 'Published'
                                  ? 'published'
                                  : 'draft'
                              }`}
                              style={{ border: 'none' }}
                            >
                              {article.status}
                            </button>
                          </td>

                          {/* Displays the publication date or creation date as a fallback. */}
                          <td>
                            {formatShortDate(
                              article.publishedAt || article.createdAt
                            )}
                          </td>

                          {/* Provides edit and delete actions for each article. */}
                          <td>
                            <div className="article-action-buttons">
                              {/* Opens the edit page for the selected article. */}
                              <Link
                                to={`/admin/edit/${articleId}`}
                                className="article-action edit"
                                title="Edit article"
                              >
                                <Edit size={17} />
                              </Link>

                              {/* Deletes the selected article after confirmation. */}
                              <button
                                type="button"
                                className="article-action delete"
                                title="Delete article"
                                onClick={() => handleDelete(articleId)}
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    // Displays a helpful message when no articles match the filters.
                    <tr>
                      <td colSpan="6" className="articles-no-results">
                        <Eye size={25} />
                        <p>No articles found.</p>
                        <span>Try changing your search or filters.</span>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default ManageArticles;
