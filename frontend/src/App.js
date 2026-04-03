import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

import Home from './pages/home.js';
import Dashboard from './pages/dashboard.js';
import Login from './pages/Login.js';
import Register from './pages/Register.js';
import ProductList from './pages/ProductList.js';
import ProductDetail from './pages/ProductDetail.js';
import CreateProduct from './pages/CreateProduct.js';
import Categories from './pages/Categories.js';
import CategoryProducts from './pages/CategoryProducts.js';
import SubcategoryProducts from './pages/SubcategoryProducts.js';
import Leaderboard from './pages/Leaderboard.js';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Profile from './pages/Profile.jsx';
import Navbar from './components/Navbar.jsx';

import './App.css';
import HumanBadge from './components/HumenBadge.js';

/* Wrapper so we can use useLocation inside BrowserRouter */
function AppContent({ user, setUser, logout, loading }) {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');

  const PrivateRoute = ({ children }) =>
    user ? children : <Navigate to="/login" replace />;

  if (loading) return <div className="loading-container"><div className="spinner"></div><p>Loading...</p></div>;

  return (
    <>
      {!isAdminPage && <Navbar user={user} logout={logout} />}

      <Routes>
        <Route path="/" element={<Home user={user} logout={logout} />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login setUser={setUser} />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register setUser={setUser} />} />
        <Route path="/products" element={<ProductList user={user} />} />
        <Route path="/product/:id" element={<ProductDetail user={user} />} />
        <Route path="/categories" element={<Categories user={user} />} />
        <Route path="/category/:categoryId/products" element={<CategoryProducts user={user} />} />
        <Route path="/leaderboard" element={<Leaderboard user={user} logout={logout} />} />
        <Route path="/subcategory/:subcategoryId/products" element={<SubcategoryProducts user={user} />} />
        <Route path="/create-product" element={<PrivateRoute><CreateProduct user={user} /></PrivateRoute>} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard user={user} logout={logout} /></PrivateRoute>} />
        <Route path="/admin/dashboard" element={<AdminDashboard user={user} />} />
        <Route path="/profile" element={<PrivateRoute><Profile user={user} /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!isAdminPage && (
        <footer className="site-footer">
          <div className="footer-grid">
            <div className="footer-brand">
              <h3>🗳️ ProductVote</h3>
              <p>A community-driven platform to discover, evaluate, and vote on the next big products.</p>
            </div>
            <div className="footer-col">
              <h4>Explore</h4>
              <a href="/products">All Products</a>
              <a href="/categories">Categories</a>
              <a href="/leaderboard">Leaderboard</a>
            </div>
            <div className="footer-col">
              <h4>Account</h4>
              <a href="/login">Login</a>
              <a href="/register">Register</a>
              <a href="/dashboard">Dashboard</a>
            </div>
            <div className="footer-col">
              <h4>Project</h4>
              <a href="#">GitHub</a>
              <a href="#">Documentation</a>
              <a href="#">API Reference</a>
            </div>
          </div>
          <div className="footer-bottom">
            © {new Date().getFullYear()} ProductVote. All rights reserved. Built with ❤️ using MERN Stack.
          </div>
        </footer>
      )}

      <HumanBadge />
    </>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      if (token && storedUser && storedUser !== "undefined") {
        setUser(JSON.parse(storedUser));
      } else { setUser(null); }
    } catch {
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    setLoading(false);
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <BrowserRouter>
      <AppContent user={user} setUser={setUser} logout={logout} loading={loading} />
    </BrowserRouter>
  );
}

export default App;
