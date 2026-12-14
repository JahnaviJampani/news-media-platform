
import { Link } from 'react-router-dom';
import { UserCircle, LogOut } from 'lucide-react';

function AdminNavbar() {
  return (
    <header className="admin-navbar">

      <div className="admin-navbar-title">
        <h2>Administrator Panel</h2>
        <p>Manage your news platform</p>
      </div>

      <div className="admin-navbar-actions">

        <div className="admin-profile">
          <UserCircle size={23} />
          <span>Administrator</span>
        </div>

        <Link to="/login" className="admin-logout">
          <LogOut size={18} />
          <span>Logout</span>
        </Link>

      </div>

    </header>
  );
}

export default AdminNavbar;
