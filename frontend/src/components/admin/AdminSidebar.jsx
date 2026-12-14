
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

      {/* Admin Branding */}
      <Link to="/admin/dashboard" className="admin-sidebar-brand">
        <Newspaper size={27} />
        <span>NEWS.MEDIA</span>
      </Link>

      <div className="admin-sidebar-label">
        ADMINISTRATION
      </div>

      {/* Navigation Links */}
      <nav className="admin-sidebar-nav">

        <NavLink to="/admin/dashboard">
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/admin/create">
          <FilePlus size={19} />
          <span>Create Article</span>
        </NavLink>

        <NavLink to="/admin/articles">
          <Files size={19} />
          <span>Manage Articles</span>
        </NavLink>

      </nav>

      {/* Return to Reader Website */}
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
