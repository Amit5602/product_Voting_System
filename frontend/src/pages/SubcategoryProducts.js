import API_BASE_URL from '../apiConfig';
import React, { useState, useEffect } from 'react';
import { io as ioClient } from 'socket.io-client';
import { useParams, Link } from 'react-router-dom';

const ENABLE_REALTIME = process.env.REACT_APP_ENABLE_REALTIME === 'true';

const SubcategoryProducts = ({ user }) => {

  const { subcategoryId } = useParams();

  const [products, setProducts] = useState([]);
  const [subcategory, setSubcategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const [myVotesByProduct, setMyVotesByProduct] = useState({});
  const [commentByProduct, setCommentByProduct] = useState({});
  const [userComments, setUserComments] = useState({});

  useEffect(() => {
    fetchSubcategoryData();
  }, [subcategoryId]);

  useEffect(() => {
    const fetchMyVotes = async () => {
      if (!user) {
        setMyVotesByProduct({});
        return;
      }

      try {
        const token = localStorage.getItem("token") || "";

        const res = await fetch(`${API_BASE_URL}/api/votes/my-votes`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!res.ok) return;

        const data = await res.json();
        const votes = data.votes || data.data || data || [];

        const map = {};
        votes.forEach(v => {
          const pid = v.product?._id || v.product;
          if (pid) map[pid] = v.voteType;
        });

        setMyVotesByProduct(map);

      } catch {}
    };

    fetchMyVotes();
  }, [user]);

  useEffect(() => {
    if (!ENABLE_REALTIME) return;

    const socket = ioClient(${API_BASE_URL}');

    const onProductVoted = ({ productId, upvotes, downvotes, totalVotes }) => {
      setProducts(prev =>
        prev.map(p =>
          p._id === productId ? { ...p, upvotes, downvotes, totalVotes } : p
        )
      );

      setNotification("Votes updated");
      setTimeout(() => setNotification(null), 2000);
    };

    socket.on('product:voted', onProductVoted);

    return () => {
      socket.off('product:voted', onProductVoted);
      socket.disconnect();
    };
  }, []);

  const fetchSubcategoryData = async () => {
    setLoading(true);

    try {
      const [subRes, prodRes] = await Promise.all([
        fetch(`http://localhost:5000/api/subcategories/${subcategoryId}`),
        fetch(`http://localhost:5000/api/products/subcategory/${subcategoryId}`)
      ]);

      if (!subRes.ok || !prodRes.ok) throw new Error();

      const subData = await subRes.json();
      const prodData = await prodRes.json();

      setSubcategory(subData.subcategory || subData.data || subData);
      const list = prodData.products || prodData.data || prodData || [];
      setProducts(Array.isArray(list) ? list : []);

    } catch {
      setSubcategory(null);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (productId, voteType) => {

    if (!user) {
      alert("Login required");
      return;
    }

    try {
      const token = localStorage.getItem("token") || "";

      const res = await fetch(`${API_BASE_URL}/api/votes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          productId,
          voteType,
          comment: commentByProduct[productId] || undefined
        })
      });

      if (!res.ok) throw new Error();

      setMyVotesByProduct(prev => ({ ...prev, [productId]: voteType }));
      setUserComments(prev => ({ ...prev, [productId]: commentByProduct[productId] || '' }));
      setCommentByProduct(prev => ({ ...prev, [productId]: '' }));

      fetchSubcategoryData();

      setNotification("✅ Vote recorded");
      setTimeout(() => setNotification(null), 2500);

    } catch {
      alert("Voting failed");
    }
  };

  const handleUpdateComment = async (productId) => {
    const voteType = myVotesByProduct[productId];
    if (!voteType) return;

    try {
      const token = localStorage.getItem("token") || "";

      const res = await fetch(`${API_BASE_URL}/api/votes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          productId,
          voteType,
          comment: commentByProduct[productId] || ''
        })
      });

      if (!res.ok) throw new Error();

      setUserComments(prev => ({ ...prev, [productId]: commentByProduct[productId] || '' }));
      setNotification("Comment updated");
      setTimeout(() => setNotification(null), 2000);

    } catch {
      alert("Update failed");
    }
  };

  if (loading) return <div className="loading">Loading products...</div>;

  if (!subcategory) {
    return (
      <div className="error-message">
        <h2>Subcategory not found</h2>
        <Link to="/categories" className="btn-secondary">Back to Categories</Link>
      </div>
    );
  }

  return (
    <div className="subcategory-products-container">

      {notification && <div className="toast-notification">{notification}</div>}

      <div className="subcategory-header">
        <h1>{subcategory.title}</h1>
        {subcategory.description && <p>{subcategory.description}</p>}
      </div>

      <div className="products-grid">

        {products.length > 0 ? (
          products.map(product => (

            <div key={product._id} className="product-card">

              <div className="product-image">
                <img
                  src={
                    product.images?.[0] ||
                    `https://via.placeholder.com/300x200/e2e8f0/64748b?text=${encodeURIComponent(product.name?.slice(0,20) || "Product")}`
                  }
                  alt={product.name}
                />
              </div>

              <div className="product-info">
                <h3>{product.name}</h3>
                <p className="company">{product.company?.companyName || product.company?.name}</p>
                <p className="price">₹{product.price}</p>

                <div className="vote-stats">
                  <span>👍 {product.upvotes || 0}</span>
                  <span>👎 {product.downvotes || 0}</span>
                  {myVotesByProduct[product._id] && (
                    <span>You voted {myVotesByProduct[product._id] === 'upvote' ? '👍' : '👎'}</span>
                  )}
                </div>

                {product.status === "voting" && user?.role === "user" && (
                  <div className="vote-buttons">

                    <textarea
                      value={commentByProduct[product._id] || userComments[product._id] || ''}
                      onChange={(e) => setCommentByProduct(prev => ({ ...prev, [product._id]: e.target.value }))}
                      rows={2}
                      placeholder="Optional comment"
                    />

                    <button
                      onClick={() => handleVote(product._id, 'upvote')}
                      disabled={!!myVotesByProduct[product._id]}
                      className="btn-upvote"
                    >
                      👍 Upvote
                    </button>

                    <button
                      onClick={() => handleVote(product._id, 'downvote')}
                      disabled={!!myVotesByProduct[product._id]}
                      className="btn-downvote"
                    >
                      👎 Downvote
                    </button>

                    {myVotesByProduct[product._id] && (
                      <button
                        onClick={() => handleUpdateComment(product._id)}
                        className="btn-update-comment"
                      >
                        Update Comment
                      </button>
                    )}

                  </div>
                )}

                <Link to={`/product/${product._id}`} className="btn-view">
                  View Details
                </Link>

              </div>

            </div>

          ))
        ) : (
          <div className="no-products">
            <p>No products found.</p>
          </div>
        )}

      </div>

      <div className="back-navigation">
        <Link to="/categories" className="btn-secondary">← Back to Categories</Link>
      </div>

    </div>
  );
};

export default SubcategoryProducts;

