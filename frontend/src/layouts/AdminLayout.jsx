
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminNavbar from '../components/admin/AdminNavbar';

function AdminLayout() {
  return (
    <div className="admin-layout">

      {/* Administrator Sidebar */}
      <AdminSidebar />

      <div className="admin-main">

        {/* Administrator Top Navigation */}
        <AdminNavbar />

        {/* Administrator Page Content */}
        <main className="admin-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default AdminLayout;
