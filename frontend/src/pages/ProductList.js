import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const ProductList = ({ user }) => {

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // This is status
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [sortBy, setSortBy] = useState('newest');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchTerm) {
        searchProducts();
      } else {
        fetchProducts();
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, filter, sortBy, selectedCategory]);

  const fetchCategories = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data.data || data.categories || data || []);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const searchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`http://localhost:5000/api/products/search?q=${searchTerm}`);
      if (!response.ok) throw new Error();
      const data = await response.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setError('Search failed');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const highlightText = (text, highlight) => {
    if (!highlight.trim()) {
      return <span>{text}</span>;
    }
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === highlight.toLowerCase() ?
            <mark key={i} style={{ backgroundColor: '#fef08a', padding: '0 2px' }}>{part}</mark> :
            part
        )}
      </span>
    );
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');

      let url = 'http://localhost:5000/api/products';
      const params = new URLSearchParams();

      if (filter !== 'all') params.append('status', filter);
      if (selectedCategory) params.append('category', selectedCategory);
      if (sortBy) params.append('sortBy', sortBy);

      if (params.toString()) url += '?' + params.toString();

      const res = await fetch(url);
      if (!res.ok) throw new Error();

      const data = await res.json();
      const list = data.products || data.data || data || [];

      setProducts(Array.isArray(list) ? list : []);

    } catch {
      setError('Failed to fetch products');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (productId, voteType) => {

    if (!user) {
      alert('Please login first');
      return;
    }

    try {
      const token = localStorage.getItem("token") || "";

      const res = await fetch(`http://localhost:5000/api/votes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          productId,
          voteType
        })
      });

      if (res.status === 401) {
        alert("Session expired. Please log in again.");
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return;
      }

      if (!res.ok) {
        const errText = await res.text();
        console.error("Voting failed:", res.status, errText);
        throw new Error(errText);
      }
      await fetchProducts();

    } catch (err) {
      console.error(err);
      alert('Voting failed: ' + err.message);
    }
  };

  if (loading) return (
    <div className="loading-container">
      <div className="spinner"></div>
      <p>Loading products...</p>
    </div>
  );

  return (
    <div className="product-list-container">

      <header className="page-header">
        <h1>All Products</h1>

        <div className="search-container" style={{ margin: '20px 0', width: '100%', maxWidth: '600px' }}>
          <input
            type="text"
            placeholder="Search by product name or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 20px',
              borderRadius: '25px',
              border: '2px solid #e2e8f0',
              fontSize: '1rem',
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = '#2563eb'}
            onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
          />
        </div>

        <div className="filters" style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginBottom: '20px' }}>

          <div className="filter-group">
            <label>Category:</label>
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              <option value="">All Categories</option>
              {Array.isArray(categories) && categories.map(cat => (
                <option key={cat._id} value={cat._id}>{cat.title}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Status:</label>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All Products</option>
              <option value="voting">Voting</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Sort by:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="most-voted">Most Voted</option>
              <option value="highest-rated">Highest Rated</option>
            </select>
          </div>

        </div>
      </header>

      {error && <div className="error-message">{error}</div>}

      <div className="products-grid">

        {Array.isArray(products) && products.length > 0 ? (
          products.map(product => (

            <div key={product._id} className="product-card">

              <div className="product-image">
                <img
                  src={
                    product.images?.[0] ||
                    `https://via.placeholder.com/300x200/e2e8f0/64748b?text=${encodeURIComponent(product.name?.slice(0, 20) || "Product")}`
                  }
                  alt={product.name}
                />
              </div>

              <div className="product-info">
                <h3>{highlightText(product.name, searchTerm)}</h3>

                <p className="company">
                  {product.company?.companyName || product.company?.name}
                </p>

                <p className="description">{highlightText(product.description, searchTerm)}</p>
                <p className="price">₹{product.price}</p>

                <div className="product-meta">
                  <span className={`status ${product.status}`}>{product.status}</span>
                  <span className="category">{product.category?.title}</span>
                  {product.subcategory && <span className="subcategory">{product.subcategory.title}</span>}
                </div>

                <div className="vote-stats">
                  <span>👍 {product.upvotes || 0}</span>
                  <span>👎 {product.downvotes || 0}</span>
                  <span>{product.votePercentage || 0}% positive</span>
                </div>

                <div className="product-actions">

                  {user ? (
                    <div className="vote-buttons">
                      <button
                        onClick={() => handleVote(product._id, 'upvote')}
                        className="btn-vote btn-upvote"
                      >
                        👍 Upvote
                      </button>

                      <button
                        onClick={() => handleVote(product._id, 'downvote')}
                        className="btn-vote btn-downvote"
                      >
                        👎 Downvote
                      </button>
                    </div>
                  ) : (
                    <p className="login-prompt">Login to vote on products</p>
                  )}

                  <Link to={`/product/${product._id}`} className="btn-view">
                    View Details
                  </Link>

                </div>
              </div>

            </div>

          ))
        ) : (
          <div className="no-products">
            <p>No products found.</p>
          </div>
        )}

      </div>

    </div>
  );
};

export default ProductList;
