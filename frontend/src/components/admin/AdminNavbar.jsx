import { useNavigate } from 'react-router-dom';
import { UserCircle, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

function AdminNavbar() {
  // Access the logged-in administrator's details and logout function.
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Log out the current administrator and redirect to the login page.
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="admin-navbar">

      {/* Administrator panel title and description */}
      <div className="admin-navbar-title">
        <h2>Administrator Panel</h2>
        <p>Manage your news platform</p>
      </div>

      {/* Administrator profile and logout controls */}
      <div className="admin-navbar-actions">

        {/* Display the logged-in user's name or a default label */}
        <div className="admin-profile">
          <UserCircle size={23} />
          <span>{user?.name || 'Administrator'}</span>
        </div>

        {/* Logout button */}
        <button
          type="button"
          className="admin-logout"
          style={{ border: 'none', background: 'transparent' }}
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>

      </div>

    </header>
  );
}

export default AdminNavbar;