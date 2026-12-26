import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FilePlus,
  Files,
  Newspaper,
  ExternalLink
} from 'lucide-react';

function AdminSidebar() {
  return (
    <aside className="admin-sidebar">

      {/* Platform branding with a link to the admin dashboard */}
      <Link to="/admin/dashboard" className="admin-sidebar-brand">
        <Newspaper size={27} />
        <span>NEWS.MEDIA</span>
      </Link>

      {/* Section label for administrator navigation */}
      <div className="admin-sidebar-label">
        ADMINISTRATION
      </div>

      {/* Admin navigation links with active-route highlighting */}
      <nav className="admin-sidebar-nav">

        {/* Navigate to the admin dashboard */}
        <NavLink to="/admin/dashboard">
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </NavLink>

        {/* Navigate to the article creation page */}
        <NavLink to="/admin/create">
          <FilePlus size={19} />
          <span>Create Article</span>
        </NavLink>

        {/* Navigate to the article management page */}
        <NavLink to="/admin/articles">
          <Files size={19} />
          <span>Manage Articles</span>
        </NavLink>

      </nav>

      {/* Link to return to the main website */}
      <div className="admin-sidebar-bottom">
        <Link to="/" className="admin-back-link">
          <ExternalLink size={18} />
          <span>View Website</span>
        </Link>
      </div>

    </aside>
  );
}

export default AdminSidebar;