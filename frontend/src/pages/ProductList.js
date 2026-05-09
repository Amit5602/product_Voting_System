import API_BASE_URL from '../apiConfig';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import socket from '../socket';

const ProductList = ({ user }) => {

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // This is status
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [sortBy, setSortBy] = useState('newest');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAiMode, setIsAiMode] = useState(false);

  useEffect(() => {
    fetchCategories();
    
    // Connect socket if not connected
    if (!socket.connected) socket.connect();

    // Listen for live vote updates
    const handleLiveVote = (data) => {
      setProducts(prevProducts => {
        return prevProducts.map(p => {
          if (p._id === data.productId) {
            return {
              ...p,
              upvotes: data.upvotes,
              downvotes: data.downvotes,
              totalVotes: data.totalVotes,
              averageRating: data.averageRating,
              votePercentage: ((data.upvotes / (data.totalVotes || 1)) * 100).toFixed(1)
            };
          }
          return p;
        });
      });
    };

    socket.on('product:voted', handleLiveVote);

    return () => {
      socket.off('product:voted', handleLiveVote);
    };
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
  }, [searchTerm, filter, sortBy, selectedCategory, isAiMode]);

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/categories`);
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
      const endpoint = isAiMode ? 'ai-search' : 'search';
      const response = await fetch(`http://localhost:5000/api/products/${endpoint}?q=${searchTerm}`);
      if (!response.ok) throw new Error();
      const data = await response.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setError(isAiMode ? 'AI Search encountered an error' : 'Search failed');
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

      let url = `${API_BASE_URL}/api/products`;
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

        <div className="search-container" style={{ margin: '20px 0', width: '100%', maxWidth: '600px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <input
              type="text"
              placeholder={isAiMode ? "Describe what you're looking for (AI Mode)..." : "Search by product name or category..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 20px',
                paddingRight: '45px',
                borderRadius: '25px',
                border: isAiMode ? '2px solid #8b5cf6' : '2px solid #e2e8f0',
                fontSize: '1rem',
                outline: 'none',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: isAiMode ? '0 0 15px rgba(139, 92, 246, 0.2)' : 'none',
                backgroundColor: isAiMode ? '#faf9ff' : '#fff'
              }}
            />
            {isAiMode && <span style={{ position: 'absolute', right: '15px', top: '50%', transform: 'translateY(-50%)', fontSize: '1.2rem' }}>✨</span>}
          </div>
          
          <button 
             onClick={() => setIsAiMode(!isAiMode)}
             style={{
               padding: '10px 20px',
               borderRadius: '20px',
               border: 'none',
               cursor: 'pointer',
               backgroundColor: isAiMode ? '#8b5cf6' : '#e2e8f0',
               color: isAiMode ? '#fff' : '#64748b',
               fontWeight: '600',
               transition: 'all 0.2s',
               display: 'flex',
               alignItems: 'center',
               gap: '5px',
               boxShadow: isAiMode ? '0 4px 12px rgba(139, 92, 246, 0.3)' : 'none'
             }}
          >
            {isAiMode ? '✨ AI Mode ON' : '🤖 AI Search'}
          </button>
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

      <div className="products-grid animate-fade-in">

        {Array.isArray(products) && products.length > 0 ? (
          products.map(product => (

            <div key={product._id} className="glass-card product-card-premium">

              <div className="product-card-image">
                <img
                  src={
                    product.images?.[0] ||
                    `https://via.placeholder.com/400x250/e2e8f0/64748b?text=${encodeURIComponent(product.name?.slice(0, 20) || "Product")}`
                  }
                  alt={product.name}
                />
                <div className="card-price-badge">₹{product.price}</div>
              </div>

              <div className="product-card-body">
                <div className="card-top-meta">
                   <div className="badge-status-row">
                      <span className={`badge-pill status-${product.status}`}>{product.status}</span>
                      <span className="badge-pill category-pill">{product.category?.title}</span>
                   </div>
                </div>

                <h3 className="card-title">{highlightText(product.name, searchTerm)}</h3>

                <p className="card-company">
                  by {product.company?.companyName || product.company?.name || "Unknown Creator"}
                </p>

                <p className="card-description">
                  {product.description?.length > 90 
                    ? product.description.substring(0, 90) + '...' 
                    : product.description}
                </p>

                <div className="card-spacer"></div>

                <div className="card-voting-row">
                   <div className="vote-chip positive">
                      <span className="icon">👍</span> {product.upvotes || 0}
                   </div>
                   <div className="vote-chip negative">
                      <span className="icon">👎</span> {product.downvotes || 0}
                   </div>
                   <div className="vote-chip percentage">
                      {product.votePercentage || 0}% <span className="label">Positive</span>
                   </div>
                </div>

                <div className="card-actions-row">
                  {user ? (
                    <div className="action-buttons-group">
                      <button
                        onClick={() => handleVote(product._id, 'upvote')}
                        className="btn-action up"
                        title="Upvote"
                      >
                        🚀 Up
                      </button>

                      <button
                        onClick={() => handleVote(product._id, 'downvote')}
                        className="btn-action down"
                        title="Downvote"
                      >
                        📉 Down
                      </button>
                    </div>
                  ) : (
                    <div className="login-to-vote">Login to vote</div>
                  )}

                  <Link to={`/product/${product._id}`} className="btn-detail">
                    Explore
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

