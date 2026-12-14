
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

const dashboardStats = [
  {
    title: 'Total Articles',
    value: '24',
    description: 'All articles created',
    icon: <FileText size={23} />,
    color: 'blue',
  },
  {
    title: 'Published',
    value: '18',
    description: 'Live on the website',
    icon: <CheckCircle size={23} />,
    color: 'green',
  },
  {
    title: 'Drafts',
    value: '06',
    description: 'Waiting for publication',
    icon: <Clock size={23} />,
    color: 'orange',
  },
];

const recentArticles = [
  {
    id: '1',
    title: 'The Future of Digital Innovation',
    category: 'Technology',
    status: 'Published',
    date: '14 Dec 2026',
  },
  {
    id: '2',
    title: 'Understanding the Global Economy',
    category: 'Business',
    status: 'Draft',
    date: '13 Dec 2026',
  },
  {
    id: '3',
    title: 'New Developments in Scientific Research',
    category: 'Science',
    status: 'Published',
    date: '12 Dec 2026',
  },
  {
    id: '4',
    title: 'The Changing World of Sports',
    category: 'Sports',
    status: 'Draft',
    date: '11 Dec 2026',
  },
];

function Dashboard() {
  return (
    <div className="dashboard-page">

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

      <section className="dashboard-quick-actions">
        <div className="dashboard-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Common tasks for managing your platform.</p>
          </div>
        </div>

        <div className="quick-action-grid">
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

      <section className="dashboard-recent">
        <div className="dashboard-section-heading">
          <div>
            <h2>Recent Articles</h2>
            <p>A quick overview of recently managed articles.</p>
          </div>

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
              {recentArticles.map((article) => (
                <tr key={article.id}>
                  <td className="dashboard-article-title">
                    {article.title}
                  </td>

                  <td>{article.category}</td>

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

                  <td>{article.date}</td>

                  <td>
                    <Link
                      to={`/admin/edit/${article.id}`}
                      className="dashboard-edit-link"
                      aria-label={`Edit ${article.title}`}
                    >
                      <Edit size={17} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="dashboard-footer-note">
        <Eye size={17} />
        <span>
          Your dashboard gives you an overview of your content management activity.
        </span>
      </div>

    </div>
  );
}

export default Dashboard;
