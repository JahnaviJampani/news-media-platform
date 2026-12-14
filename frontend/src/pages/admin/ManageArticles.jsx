
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Filter
} from 'lucide-react';

const initialArticles = [
  {
    id: '1',
    title: 'The Future of Digital Innovation',
    category: 'Technology',
    author: 'Technology Desk',
    status: 'Published',
    date: '14 Dec 2026'
  },
  {
    id: '2',
    title: 'Understanding the Global Economy',
    category: 'Business',
    author: 'Business Desk',
    status: 'Draft',
    date: '13 Dec 2026'
  },
  {
    id: '3',
    title: 'New Developments in Scientific Research',
    category: 'Science',
    author: 'Science Desk',
    status: 'Published',
    date: '12 Dec 2026'
  },
  {
    id: '4',
    title: 'The Changing World of Sports',
    category: 'Sports',
    author: 'Sports Desk',
    status: 'Draft',
    date: '11 Dec 2026'
  },
  {
    id: '5',
    title: 'Digital Services and Their Impact on India',
    category: 'India',
    author: 'India Desk',
    status: 'Published',
    date: '10 Dec 2026'
  }
];

function ManageArticles() {
  const [articles, setArticles] = useState(initialArticles);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredArticles = articles.filter((article) => {
    const matchesSearch = article.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      categoryFilter === 'All' ||
      article.category === categoryFilter;

    const matchesStatus =
      statusFilter === 'All' ||
      article.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this article?'
    );

    if (confirmDelete) {
      setArticles((previousArticles) =>
        previousArticles.filter((article) => article.id !== id)
      );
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

        <Link
          to="/admin/create"
          className="dashboard-create-button"
        >
          <Plus size={18} />
          Create Article
        </Link>
      </div>

      <div className="articles-overview">
        <div>
          <span>Total Articles</span>
          <h2>{articles.length}</h2>
        </div>

        <div>
          <span>Published</span>
          <h2>
            {articles.filter((article) => article.status === 'Published').length}
          </h2>
        </div>

        <div>
          <span>Drafts</span>
          <h2>
            {articles.filter((article) => article.status === 'Draft').length}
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
                filteredArticles.map((article) => (
                  <tr key={article.id}>
                    <td className="articles-table-title">
                      {article.title}
                    </td>

                    <td>{article.category}</td>
                    <td>{article.author}</td>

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
                      <div className="article-action-buttons">
                        <Link
                          to={`/admin/edit/${article.id}`}
                          className="article-action edit"
                          title="Edit article"
                        >
                          <Edit size={17} />
                        </Link>

                        <button
                          type="button"
                          className="article-action delete"
                          title="Delete article"
                          onClick={() => handleDelete(article.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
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
    </div>
  );
}

export default ManageArticles;
