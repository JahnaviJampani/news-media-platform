
import { Routes, Route } from 'react-router-dom';

// Layouts
import ReaderLayout from '../layouts/ReaderLayout';
import AdminLayout from '../layouts/AdminLayout';

// Authentication
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ReaderRegister from '../pages/auth/ReaderRegister';

// Reader pages
import Home from '../pages/reader/Home';
import Categories from '../pages/reader/Categories';
import Search from '../pages/reader/Search';
import ArticleDetails from '../pages/reader/ArticleDetails';

// Admin pages
import Dashboard from '../pages/admin/Dashboard';
import CreateArticle from '../pages/admin/CreateArticle';
import ManageArticles from '../pages/admin/ManageArticles';
import EditArticle from '../pages/admin/EditArticle';
import AdminRegister from '../pages/admin/AdminRegister';

// Route protection
import ProtectedRoute from '../components/common/ProtectedRoute';

// Error page
import NotFound from '../pages/errors/NotFound';

function AppRoutes() {
  return (
    <Routes>

      {/* PUBLIC READER PAGES */}
      <Route element={<ReaderLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/search" element={<Search />} />
        <Route path="/article/:id" element={<ArticleDetails />} />
      </Route>

      {/* AUTHENTICATION PAGES */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/register/reader" element={<ReaderRegister />} />
      <Route path="/admin/register" element={<AdminRegister />} />

      {/* PROTECTED ADMIN PAGES */}
      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="create" element={<CreateArticle />} />
          <Route path="articles" element={<ManageArticles />} />
          <Route path="edit/:id" element={<EditArticle />} />
        </Route>
      </Route>

      {/* 404 PAGE */}
      <Route path="*" element={<NotFound />} />

    </Routes>
  );
}

export default AppRoutes;
