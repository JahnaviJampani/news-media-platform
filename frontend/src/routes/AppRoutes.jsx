
import { Routes, Route } from 'react-router-dom';

import ReaderLayout from '../layouts/ReaderLayout';
import AdminLayout from '../layouts/AdminLayout';

import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ReaderRegister from '../pages/auth/ReaderRegister';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';

import Home from '../pages/reader/Home';
import Categories from '../pages/reader/Categories';
import Search from '../pages/reader/Search';
import ArticleDetails from '../pages/reader/ArticleDetails';

import Dashboard from '../pages/admin/Dashboard';
import CreateArticle from '../pages/admin/CreateArticle';
import ManageArticles from '../pages/admin/ManageArticles';
import EditArticle from '../pages/admin/EditArticle';
import AdminLogin from '../pages/admin/AdminLogin';
import AdminRegister from '../pages/admin/AdminRegister';

import ProtectedRoute from '../components/common/ProtectedRoute';

import NotFound from '../pages/errors/NotFound';

// Defines application routes and controls access to reader and admin sections.
function AppRoutes() {
  return (
    <Routes>

      {/* Public authentication routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/register/reader" element={<ReaderRegister />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* Admin authentication routes */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/register" element={<AdminRegister />} />

      {/* Protected reader routes using the common reader layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<ReaderLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/search" element={<Search />} />
          <Route path="/article/:id" element={<ArticleDetails />} />
        </Route>
      </Route>

      {/* Admin-only routes protected by role-based access control */}
      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="create" element={<CreateArticle />} />
          <Route path="articles" element={<ManageArticles />} />
          <Route path="edit/:id" element={<EditArticle />} />
        </Route>
      </Route>

      {/* Displays the not-found page for undefined routes */}
      <Route path="*" element={<NotFound />} />

    </Routes>
  );
}

export default AppRoutes;
