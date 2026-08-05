import API_BASE_URL from '../apiConfig';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Dashboard = ({ user, logout }) => {

  const [userProducts, setUserProducts] = useState([]);
  const [userVotes, setUserVotes] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (user) fetchUserData();
  }, [user]);

  const fetchUserData = async () => {
    try {

      const token = localStorage.getItem("token") || "";

      const [productsRes, votesRes, allRes, trendingRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/products/company/my-products`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/api/votes/my-votes`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/api/products`),
        fetch(`${API_BASE_URL}/api/products/trending`)
      ]);

      const productsData = await productsRes.json();
      const votesData = await votesRes.json();
      const allData = await allRes.json();
      const trendingData = await trendingRes.json();

      setUserProducts(productsData.products || productsData.data || productsData || []);
      setUserVotes(votesData.votes || votesData.data || votesData || []);
      setAllProducts((allData.products || allData.data || allData || []).slice(0, 10));
      setTrendingProducts((trendingData.products || trendingData.data || trendingData || []).slice(0, 10));

    } catch (error) {
      console.error("Dashboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-container">

      <main className="dashboard-content">

        <div className="dashboard-tabs">
          <button className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
            Overview
          </button>
          <button className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>
            All Products
          </button>
          <button className={`tab-btn ${activeTab === 'trending' ? 'active' : ''}`} onClick={() => setActiveTab('trending')}>
            Trending
          </button>
          <button className={`tab-btn ${activeTab === 'my-activity' ? 'active' : ''}`} onClick={() => setActiveTab('my-activity')}>
            My Activity
          </button>
        </div>

        {activeTab === 'overview' && (
          <div className="dashboard-grid">

            <div className="dashboard-card">
              <h2>Profile Information</h2>
              <div className="profile-info">
                <p><strong>Name:</strong> {user?.name}</p>
                <p><strong>Email:</strong> {user?.email}</p>
                <p><strong>Role:</strong> {user?.role}</p>
                {user?.companyName && <p><strong>Company:</strong> {user.companyName}</p>}
              </div>
            </div>

            <div className="dashboard-card">
              <h2>Quick Stats</h2>
              <div className="stats-grid">
                <div className="stat-item">
                  <h3>{userVotes.length}</h3>
                  <p>Votes Cast</p>
                </div>
                {user?.role === 'company' && (
                  <div className="stat-item">
                    <h3>{userProducts.length}</h3>
                    <p>Products Created</p>
                  </div>
                )}
                <div className="stat-item">
                  <h3>{allProducts.length}</h3>
                  <p>Total Products</p>
                </div>
                <div className="stat-item">
                  <h3>{trendingProducts.length}</h3>
                  <p>Trending Items</p>
                </div>
              </div>
            </div>

            <div className="dashboard-card">
              <h2>Quick Actions</h2>
              <div className="quick-actions">
                <Link to="/products" className="btn-secondary">Browse All Products</Link>
                {user?.role === 'company' && (
                  <Link to="/create-product" className="btn-primary">Create Product</Link>
                )}
                <Link to="/products/trending" className="btn-secondary">View Trending</Link>
              </div>
            </div>

          </div>
        )}

        {activeTab === 'products' && (
          <div className="products-section">
            <div className="section-header">
              <h2>All Products ({allProducts.length})</h2>
            </div>

            <div className="products-grid">
              {allProducts.map(product => (
                <div key={product._id} className="product-card">
                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p className="price">₹{product.price}</p>
                    <div className="vote-stats">
                      <span>👍 {product.upvotes || 0}</span>
                      <span>👎 {product.downvotes || 0}</span>
                    </div>
                    <Link to={`/product/${product._id}`} className="btn-view">View Details</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'trending' && (
          <div className="trending-section">
            <div className="section-header">
              <h2>Trending Products ({trendingProducts.length})</h2>
            </div>

            <div className="products-grid">
              {trendingProducts.map(product => (
                <div key={product._id} className="product-card trending">
                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p className="price">₹{product.price}</p>
                    <div className="vote-stats">
                      <span>👍 {product.upvotes || 0}</span>
                      <span>👎 {product.downvotes || 0}</span>
                    </div>
                    <Link to={`/product/${product._id}`} className="btn-view">View Details</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'my-activity' && (
          <div className="activity-section">

            {user?.role === 'company' && (
              <div className="dashboard-card">
                <h2>My Products ({userProducts.length})</h2>
                {userProducts.length > 0 ? (
                  userProducts.map(product => (
                    <div key={product._id} className="product-item">
                      <h3>{product.name}</h3>
                      <p>Status: {product.status}</p>
                      <p>Votes: {product.totalVotes || 0}</p>
                      <Link to={`/product/${product._id}`} className="btn-view">View Details</Link>
                    </div>
                  ))
                ) : (
                  <p>No products created yet.</p>
                )}
              </div>
            )}

            <div className="dashboard-card">
              <h2>My Votes ({userVotes.length})</h2>
              {userVotes.length > 0 ? (
                userVotes.map(vote => (
                  <div key={vote._id} className="vote-item">
                    <h3>{vote.product?.name}</h3>
                    <p>{vote.voteType === 'upvote' ? '👍 Upvote' : '👎 Downvote'}</p>
                    <Link to={`/product/${vote.product?._id}`} className="btn-view">View Product</Link>
                  </div>
                ))
              ) : (
                <p>No votes cast yet.</p>
              )}
            </div>

          </div>
        )}

      </main>
    </div>
  );
};

export default Dashboard;

