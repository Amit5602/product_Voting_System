import API_BASE_URL from '../apiConfig';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import socket from '../socket';

const ProductDetail = ({ user }) => {

  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [userVote, setUserVote] = useState(null);
  const [comment, setComment] = useState(''); // Vote comment
  const [rating, setRating] = useState(0);
  const [productComments, setProductComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    loadAll();
    
    // Connect socket if not connected
    if (!socket.connected) socket.connect();

    // Listen for live vote updates
    const handleLiveVote = (data) => {
      if (data.productId === id) {
        setProduct(prev => ({
          ...prev,
          upvotes: data.upvotes,
          downvotes: data.downvotes,
          totalVotes: data.totalVotes,
          averageRating: data.averageRating,
          votePercentage: ((data.upvotes / (data.totalVotes || 1)) * 100).toFixed(1)
        }));
      }
    };

    socket.on('product:voted', handleLiveVote);

    return () => {
      socket.off('product:voted', handleLiveVote);
    };
  }, [id, user]);

  const loadAll = async () => {
    await Promise.all([
      fetchProduct(),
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
      fetchComments();
    } catch (error) {
      alert(error.message);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleVote = async (voteType) => {
    if (!user) { navigate("/login"); return; }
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
      if (!res.ok) throw new Error("Voting failed");
      setComment(''); setRating(0);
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

  if (loading) return <div className="loading-full">✨ Loading Innovation...</div>;
  if (!product) return <div className="error-page">Product not found</div>;

  return (
    <div className="product-detail-immersive animate-fade-in">
      
      {/* Back Navigation Overlay */}
      <button onClick={() => navigate(-1)} className="btn-back-floating glass">
        ← Back to Browse
      </button>

      <div className="detail-hero">
        {/* Left Side: Massive Immersive Image */}
        <div className="detail-image-side">
          <img
            src={product.images?.[0] || 'https://via.placeholder.com/1200x1200?text=Innovation'}
            alt={product.name}
            className="full-immersive-img"
          />
          <div className="image-gradient-overlay"></div>
        </div>

        {/* Right Side: Detailed Info Panel */}
        <div className="detail-info-side">
          <div className="info-scroll-container">
            
            <div className="info-header">
              <div className="badge-row">
                <span className={`badge-pill status-${product.status}`}>{product.status}</span>
                <span className="category-label">{product.category?.title}</span>
              </div>
              <h1 className="detail-title">{product.name}</h1>
              <p className="detail-company">by {product.company?.companyName || product.company?.name}</p>
            </div>

            <div className="stat-cards-row">
               <div className="mini-stat glass">
                  <span className="stat-val">{product.upvotes || 0}</span>
                  <span className="stat-label">Upvotes</span>
               </div>
               <div className="mini-stat glass">
                  <span className="stat-val">{product.downvotes || 0}</span>
                  <span className="stat-label">Downvotes</span>
               </div>
               <div className="mini-stat score glass">
                  <span className="stat-val">{product.votePercentage || 0}%</span>
                  <span className="stat-label">Score</span>
               </div>
            </div>

            <section className="info-block">
              <h3>The Vision</h3>
              <p className="detail-description">{product.description}</p>
            </section>

            {product.features?.length > 0 && (
              <section className="info-block">
                <h3>Key Innovation</h3>
                <div className="features-grid-mini">
                  {product.features.map((f, i) => (
                    <div key={i} className="feature-item-mini">
                      <span className="feature-dot"></span>
                      {f}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div className="detail-meta-grid">
               <div className="meta-item">
                  <label>Market Focus</label>
                  <span>{product.targetMarket || "Global"}</span>
               </div>
               <div className="meta-item">
                  <label>Launch Window</label>
                  <span>{product.launchDate ? new Date(product.launchDate).toLocaleDateString() : "TBA"}</span>
               </div>
            </div>

            {/* Voting Section */}
            {product.status === "voting" && (
                <div className="detail-voting-card glass">
                  {user ? (
                    userVote ? (
                      <div className="user-vote-status">
                        <h4>Your Verdict: <span className={userVote.voteType}>{userVote.voteType}</span></h4>
                        <button onClick={handleRemoveVote} disabled={voting} className="btn-secondary-sm">
                          Revoke Vote
                        </button>
                      </div>
                    ) : (
                      <div className="vote-input-area">
                        <h4>Cast Your Vote</h4>
                        <div className="detail-vote-btns">
                           <button onClick={() => handleVote("upvote")} disabled={voting} className="btn-up-massive">
                              👍 Support
                           </button>
                           <button onClick={() => handleVote("downvote")} disabled={voting} className="btn-down-massive">
                              👎 Reject
                           </button>
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="login-to-vote-cta">
                       <p>Want to weigh in on this product?</p>
                       <Link to="/login" className="btn-primary-sm">Login to Vote</Link>
                    </div>
                  )}
                </div>
            )}
          </div>
        </div>
      </div>

      {/* Discussion Section */}
      <section className="discussion-area">
         <div className="discussion-container">
            <div className="discussion-header">
               <h2>Community Discussion <span>({productComments.length})</span></h2>
            </div>

            {user ? (
              <div className="post-comment-box glass">
                 <textarea
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    placeholder="Share your technical assessment or feedback..."
                    disabled={submittingComment}
                 />
                 <button 
                    onClick={handlePostComment}
                    disabled={submittingComment || !newCommentText.trim()}
                    className="btn-primary"
                 >
                    {submittingComment ? 'Syncing...' : 'Post Insight'}
                 </button>
              </div>
            ) : (
              <div className="login-discussion-prompt glass">
                 Please <Link to="/login">login</Link> to join the discussion.
              </div>
            )}

            <div className="comments-feed">
               {productComments.length > 0 ? (
                 productComments.map((c) => (
                   <div key={c._id} className="comment-premium-card glass">
                      <div className="comment-user-avatar">
                         {c.user?.name?.charAt(0) || 'A'}
                      </div>
                      <div className="comment-content-wrap">
                         <div className="comment-top">
                            <span className="comment-user-name">{c.user?.name || 'Anonymous'}</span>
                            <span className="comment-date">{new Date(c.createdAt).toLocaleDateString()}</span>
                         </div>
                         <p className="comment-text">{c.comment}</p>
                      </div>
                   </div>
                 ))
               ) : (
                 <div className="empty-discussion">No insights shared yet. Be the first!</div>
               )}
            </div>
         </div>
      </section>

    </div>
  );
};

export default ProductDetail;

