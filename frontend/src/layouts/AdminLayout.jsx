import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminNavbar from '../components/admin/AdminNavbar';

// Define the shared layout for administrator pages.
function AdminLayout() {
  return (
    <div className="admin-layout">

      {/* Display the administrator navigation sidebar */}
      <AdminSidebar />

      {/* Main area containing the navbar and page content */}
      <div className="admin-main">

        {/* Display the administrator's profile and logout button */}
        <AdminNavbar />

        {/* Render the active nested admin route */}
        <main className="admin-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default AdminLayout;