
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CheckCircle,
  Clock,
  Plus,
  ArrowRight,
  Eye,
  Edit,
} from 'lucide-react';
import Loader from '../../components/common/Loader';
import articleService from '../../services/articleService';

// Formats article dates in the Indian date format.
// Displays "Draft" when no date is available.
function formatShortDate(dateValue) {
  if (!dateValue) return 'Draft';

  return new Date(dateValue).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function Dashboard() {
  // Stores the five most recently managed articles.
  const [recentArticles, setRecentArticles] = useState([]);

  // Stores the overall article statistics displayed on the dashboard.
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0 });

  // Tracks whether dashboard data is currently being fetched.
  const [loading, setLoading] = useState(true);

  // Fetches dashboard statistics and recent articles when the component mounts.
  useEffect(() => {
    // Prevents state updates if the component unmounts before the API call finishes.
    let isMounted = true;

    const loadDashboard = async () => {
      try {
        setLoading(true);

        // Requests the five most recent articles and dashboard statistics.
        const data = await articleService.getAdminArticles({ limit: 5 });

        // Stops execution if the component has already been unmounted.
        if (!isMounted) return;

        // Updates the recent articles list.
        setRecentArticles(data.articles || []);

        // Uses API-provided statistics or fallback values if statistics are unavailable.
        setStats(
          data.stats || {
            total: (data.articles || []).length,
            published: 0,
            drafts: 0,
          }
        );
      } catch {
        // Clears the recent articles list if the API request fails.
        if (isMounted) {
          setRecentArticles([]);
        }
      } finally {
        // Hides the loading indicator after the request completes.
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Initiates dashboard data loading.
    loadDashboard();

    // Cleanup function prevents updates to an unmounted component.
    return () => {
      isMounted = false;
    };
  }, []);

  // Defines the dashboard statistic cards with their labels, values and icons.
  const dashboardStats = [
    {
      title: 'Total Articles',
      value: String(stats.total).padStart(2, '0'),
      description: 'All articles created',
      icon: <FileText size={23} />,
      color: 'blue',
    },
    {
      title: 'Published',
      value: String(stats.published).padStart(2, '0'),
      description: 'Live on the website',
      icon: <CheckCircle size={23} />,
      color: 'green',
    },
    {
      title: 'Drafts',
      value: String(stats.drafts).padStart(2, '0'),
      description: 'Waiting for publication',
      icon: <Clock size={23} />,
      color: 'orange',
    },
  ];

  return (
    <div className="dashboard-page">
      {/* Dashboard heading and shortcut for creating a new article. */}
      <div className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's what's happening with your news platform.</p>
        </div>

        <Link to="/admin/create" className="dashboard-create-button">
          <Plus size={18} />
          Create Article
        </Link>
      </div>

      {/* Displays a loader while dashboard information is being fetched. */}
      {loading ? (
        <Loader message="Loading dashboard..." />
      ) : (
        <>
          {/* Displays total, published and draft article statistics. */}
          <section className="dashboard-stats">
            {dashboardStats.map((stat) => (
              <div className="dashboard-stat-card" key={stat.title}>
                <div className={`dashboard-stat-icon ${stat.color}`}>
                  {stat.icon}
                </div>

                <div>
                  <p>{stat.title}</p>
                  <h2>{stat.value}</h2>
                  <span>{stat.description}</span>
                </div>
              </div>
            ))}
          </section>

          {/* Provides shortcuts to frequently used admin functionalities. */}
          <section className="dashboard-quick-actions">
            <div className="dashboard-section-heading">
              <div>
                <h2>Quick Actions</h2>
                <p>Common tasks for managing your platform.</p>
              </div>
            </div>

            <div className="quick-action-grid">
              {/* Navigates to the article creation page. */}
              <Link to="/admin/create" className="quick-action-card">
                <div className="quick-action-icon">
                  <Plus size={22} />
                </div>
                <div>
                  <h3>Create New Article</h3>
                  <p>Write and publish a news article.</p>
                </div>
                <ArrowRight size={19} />
              </Link>

              {/* Navigates to the article management page. */}
              <Link to="/admin/articles" className="quick-action-card">
                <div className="quick-action-icon">
                  <FileText size={22} />
                </div>
                <div>
                  <h3>Manage Articles</h3>
                  <p>View, edit and manage existing articles.</p>
                </div>
                <ArrowRight size={19} />
              </Link>
            </div>
          </section>

          {/* Displays a table containing the five most recent articles. */}
          <section className="dashboard-recent">
            <div className="dashboard-section-heading">
              <div>
                <h2>Recent Articles</h2>
                <p>A quick overview of recently managed articles.</p>
              </div>

              {/* Opens the complete article management list. */}
              <Link to="/admin/articles" className="dashboard-view-all">
                View All <ArrowRight size={16} />
              </Link>
            </div>

            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Article Title</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {/* Renders each recent article as a separate table row. */}
                  {recentArticles.map((article) => {
                    // Supports both MongoDB document IDs and regular IDs.
                    const articleId = article._id || article.id;

                    return (
                      <tr key={articleId}>
                        <td className="dashboard-article-title">
                          {article.title}
                        </td>

                        <td>{article.category}</td>

                        {/* Applies a different CSS class based on publication status. */}
                        <td>
                          <span
                            className={`article-status ${
                              article.status === 'Published'
                                ? 'published'
                                : 'draft'
                            }`}
                          >
                            {article.status}
                          </span>
                        </td>

                        {/* Displays the publication date or creation date as a fallback. */}
                        <td>
                          {formatShortDate(
                            article.publishedAt || article.createdAt
                          )}
                        </td>

                        {/* Provides a shortcut to edit the selected article. */}
                        <td>
                          <Link
                            to={`/admin/edit/${articleId}`}
                            className="dashboard-edit-link"
                            aria-label={`Edit ${article.title}`}
                          >
                            <Edit size={17} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* Provides a brief description of the dashboard's purpose. */}
      <div className="dashboard-footer-note">
        <Eye size={17} />
        <span>
          Your dashboard gives you an overview of your content management
          activity.
        </span>
      </div>
    </div>
  );
}

export default Dashboard;
