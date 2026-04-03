import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const ProductDetail = ({ user }) => {

  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [userVote, setUserVote] = useState(null);
  const [comment, setComment] = useState(''); // Vote comment
  const [rating, setRating] = useState(0);
  const [votingBreakdown, setVotingBreakdown] = useState(null);
  const [showDetailedStats, setShowDetailedStats] = useState(false);

  // New states for standalone comments
  const [productComments, setProductComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    loadAll();
  }, [id, user]);

  const loadAll = async () => {
    await Promise.all([
      fetchProduct(),
      fetchVotingBreakdown(),
      fetchComments(),
      user ? fetchUserVote() : Promise.resolve()
    ]);
  };

  const fetchProduct = async () => {
    try {
      setLoading(true);

      const res = await fetch(`http://localhost:5000/api/products/${id}`);
      if (!res.ok) throw new Error();

      const data = await res.json();
      setProduct(data.product || data.data || data);

    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserVote = async () => {
    try {
      const token = localStorage.getItem("token") || "";

      const res = await fetch(`http://localhost:5000/api/votes/my-votes`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) return;

      const data = await res.json();
      const votes = data.votes || data.data || data || [];

      const found = votes.find(v => v.product?._id === id);
      setUserVote(found || null);

    } catch { }
  };

  const fetchVotingBreakdown = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/votes/breakdown/${id}`);
      if (!res.ok) return;

      const data = await res.json();
      setVotingBreakdown(data.data || data);

    } catch { }
  };

  const fetchComments = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/comments/${id}`);
      if (res.ok) {
        const data = await res.json();
        setProductComments(data || []);
      }
    } catch (error) {
      console.error("Failed to fetch comments", error);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim() || !user) return;

    setSubmittingComment(true);
    try {
      const token = localStorage.getItem("token") || "";
      const res = await fetch(`http://localhost:5000/api/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          productId: id,
          comment: newCommentText
        })
      });

      if (!res.ok) throw new Error("Failed to post comment");

      setNewCommentText('');
      fetchComments(); // Refresh comment list
    } catch (error) {
      alert(error.message);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleVote = async (voteType) => {

    if (!user) {
      navigate("/login");
      return;
    }

    setVoting(true);

    try {
      const token = localStorage.getItem("token") || "";

      const res = await fetch(`http://localhost:5000/api/votes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          productId: id,
          voteType,
          comment: comment.trim() || undefined,
          rating: rating || undefined
        })
      });

      if (res.status === 401) {
        alert("Session expired. Please log in again.");
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return;
      }

      if (!res.ok) throw new Error("Voting failed on server");

      setComment('');
      setRating(0);

      await loadAll();

    } catch {
      alert("Voting failed");
    } finally {
      setVoting(false);
    }
  };

  const handleRemoveVote = async () => {
    try {
      setVoting(true);

      const token = localStorage.getItem("token") || "";

      const res = await fetch(`http://localhost:5000/api/votes/product/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error();

      await loadAll();

    } catch {
      alert("Failed to remove vote");
    } finally {
      setVoting(false);
    }
  };

  if (loading) return <div className="loading">Loading product...</div>;
  if (!product) return <div className="error">Product not found</div>;

  return (
    <div className="product-detail-container">

      <div className="product-detail">

        <div className="product-images">
          <img
            src={
              product.images?.[0] ||
              `https://via.placeholder.com/400x300/e2e8f0/64748b?text=${encodeURIComponent(product.name?.slice(0, 20) || "Product")}`
            }
            alt={product.name}
          />
        </div>

        <div className="product-info">

          <h1>{product.name}</h1>
          <p className="company">by {product.company?.companyName || product.company?.name}</p>
          <p className="category">{product.category?.title} - {product.subcategory?.title}</p>

          <div className="description">
            <h3>Description</h3>
            <p>{product.description}</p>
          </div>

          {product.features?.length > 0 && (
            <div className="features">
              <h3>Features</h3>
              <ul>
                {product.features.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>
          )}

          <div className="product-meta">
            <p><strong>Target Market:</strong> {product.targetMarket}</p>
            <p><strong>Launch Date:</strong> {product.launchDate ? new Date(product.launchDate).toLocaleDateString() : "-"}</p>
            <p><strong>Status:</strong> {product.status}</p>
          </div>

          <div className="vote-stats">
            <span>👍 {product.upvotes || 0}</span>
            <span>👎 {product.downvotes || 0}</span>
            <span>Total: {product.totalVotes || 0}</span>
            <span>{product.votePercentage || 0}% positive</span>
          </div>

          {product.status === "voting" && user && (
            <div className="vote-form">

              {userVote ? (
                <div className="current-vote">
                  <p>You voted: {userVote.voteType === "upvote" ? "👍 Upvote" : "👎 Downvote"}</p>
                  <button onClick={handleRemoveVote} disabled={voting} className="btn-remove-vote">
                    Remove Vote
                  </button>
                </div>
              ) : (
                <>
                  <div className="vote-buttons">
                    <button onClick={() => handleVote("upvote")} disabled={voting} className="btn-upvote">👍 Upvote</button>
                    <button onClick={() => handleVote("downvote")} disabled={voting} className="btn-downvote">👎 Downvote</button>
                  </div>

                  <div className="vote-options">
                    <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                      <option value={0}>Rating</option>
                      <option value={1}>1</option>
                      <option value={2}>2</option>
                      <option value={3}>3</option>
                      <option value={4}>4</option>
                      <option value={5}>5</option>
                    </select>

                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Optional comment"
                    />
                  </div>
                </>
              )}

            </div>
          )}

          {!user && product.status === "voting" && (
            <div className="login-prompt">
              <button onClick={() => navigate("/login")} className="btn-primary">
                Login to Vote
              </button>
            </div>
          )}

        </div>
      </div>

      <div className="actions">
        <button onClick={() => navigate("/products")} className="btn-secondary">Back</button>
        {user?.role === "company" && product.company?._id === user._id && (
          <button onClick={() => navigate(`/edit-product/${id}`)} className="btn-primary">
            Edit Product
          </button>
        )}
      </div>

      <div className="comments-section" style={{ marginTop: '40px', padding: '20px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
        <h3>Comments</h3>

        {user ? (
          <form className="comment-form" onSubmit={handlePostComment} style={{ marginBottom: '30px' }}>
            <textarea
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              placeholder="What are your thoughts on this product?"
              style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e1', marginBottom: '10px', minHeight: '80px' }}
              disabled={submittingComment}
              required
            />
            <button type="submit" disabled={submittingComment || !newCommentText.trim()} className="btn-primary">
              {submittingComment ? 'Posting...' : 'Post Comment'}
            </button>
          </form>
        ) : (
          <p style={{ marginBottom: '20px', color: '#64748b' }}>Please login to join the conversation.</p>
        )}

        <div className="comments-list">
          {productComments.length > 0 ? (
            productComments.map((c) => (
              <div key={c._id} className="comment-item" style={{ padding: '15px', backgroundColor: 'white', borderRadius: '6px', marginBottom: '10px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', color: '#64748b' }}>
                  <strong>{c.user?.name || 'Anonymous user'}</strong>
                  <span>{new Date(c.createdAt).toLocaleDateString()} {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p style={{ margin: 0, color: '#334155', whiteSpace: 'pre-wrap' }}>{c.comment}</p>
              </div>
            ))
          ) : (
            <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>No comments yet. Be the first to share your thoughts!</p>
          )}
        </div>
      </div>

    </div>
  );
};

export default ProductDetail;
