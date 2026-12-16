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

function formatShortDate(dateValue) {
  if (!dateValue) return '—';
  return new Date(dateValue).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function ManageArticles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');
  const [syncMessage, setSyncMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let isMounted = true;

    const loadArticles = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await articleService.getAdminArticles({ limit: 50 });
        if (isMounted) {
          setArticles(data.articles || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || 'Unable to load articles.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadArticles();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredArticles = articles.filter((article) => {
    const matchesSearch = article.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      categoryFilter === 'All' || article.category === categoryFilter;

    const matchesStatus =
      statusFilter === 'All' || article.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleTogglePublish = async (article) => {
    const articleId = article._id || article.id;
    const nextStatus =
      article.status === 'Published' ? 'Draft' : 'Published';

    try {
      const data = await articleService.publishArticle(articleId, nextStatus);
      const updated = data.article || data;
      setArticles((previousArticles) =>
        previousArticles.map((item) =>
          (item._id || item.id) === articleId ? updated : item
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update publication status.'
      );
    }
  };

  const handleSyncLiveNews = async () => {
    try {
      setSyncing(true);
      setError('');
      setSyncMessage('');

      const syncPayload =
        categoryFilter !== 'All' ? { category: categoryFilter } : {};
      const syncResult = await articleService.syncLiveNews(syncPayload);
      const refreshed = await articleService.getAdminArticles({ limit: 50 });

      setArticles(refreshed.articles || []);
      setSyncMessage(syncResult.message || 'Live news synced successfully.');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to sync live news right now.'
      );
    } finally {
      setSyncing(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this article?'
    );

    if (!confirmDelete) return;

    try {
      await articleService.deleteArticle(id);
      setArticles((previousArticles) =>
        previousArticles.filter(
          (article) => (article._id || article.id) !== id
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete article.');
    }
  };

  return (
    <div className="manage-articles-page">
      <div className="manage-articles-heading">
        <div>
          <span className="dashboard-eyebrow">CONTENT MANAGEMENT</span>
          <h1>Manage Articles</h1>
          <p>View, search, edit and manage your news articles.</p>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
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

          <Link to="/admin/create" className="dashboard-create-button">
            <Plus size={18} />
            Create Article
          </Link>
        </div>
      </div>

      {syncMessage && (
        <div className="create-article-message">{syncMessage}</div>
      )}
      {error && <p className="auth-error">{error}</p>}

      {loading ? (
        <Loader message="Loading articles..." />
      ) : (
        <>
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

          <section className="articles-management-panel">
            <div className="articles-panel-heading">
              <div>
                <h2>All Articles</h2>
                <p>Manage your platform's published and unpublished content.</p>
              </div>
              <span>{filteredArticles.length} Results</span>
            </div>

            <div className="articles-filters">
              <div className="articles-search">
                <Search size={19} />
                <input
                  type="text"
                  placeholder="Search article titles..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </div>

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
                  {filteredArticles.length > 0 ? (
                    filteredArticles.map((article) => {
                      const articleId = article._id || article.id;
                      return (
                        <tr key={articleId}>
                          <td className="articles-table-title">
                            {article.title}
                          </td>

                          <td>{article.category}</td>
                          <td>{article.author}</td>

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

                          <td>
                            {formatShortDate(
                              article.publishedAt || article.createdAt
                            )}
                          </td>

                          <td>
                            <div className="article-action-buttons">
                              <Link
                                to={`/admin/edit/${articleId}`}
                                className="article-action edit"
                                title="Edit article"
                              >
                                <Edit size={17} />
                              </Link>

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
