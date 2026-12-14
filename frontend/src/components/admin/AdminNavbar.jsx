import { useNavigate } from 'react-router-dom';
import { UserCircle, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

function AdminNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="admin-navbar">

      <div className="admin-navbar-title">
        <h2>Administrator Panel</h2>
        <p>Manage your news platform</p>
      </div>

      <div className="admin-navbar-actions">

        <div className="admin-profile">
          <UserCircle size={23} />
          <span>{user?.name || 'Administrator'}</span>
        </div>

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
