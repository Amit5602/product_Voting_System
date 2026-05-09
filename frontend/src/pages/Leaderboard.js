import API_BASE_URL from '..\apiConfig';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Leaderboard = ({ user, logout }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const fetchLeaderboard = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/products/leaderboard`);
            if (!response.ok) throw new Error('Failed to fetch leaderboard');
            const data = await response.json();
            setProducts(data);
        } catch (error) {
            console.error('Error fetching leaderboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const getRankBadge = (rank) => {
        if (rank === 1) return '🥇';
        if (rank === 2) return '🥈';
        if (rank === 3) return '🥉';
        return `#${rank}`;
    };

    return (
        <div className="home-container">

            <main className="main-content">
                <section className="hero" style={{ padding: '40px 20px', textAlign: 'center' }}>
                    <h2>Product Leaderboard</h2>
                    <p>The top 10 most voted products in our community.</p>
                </section>

                <section className="leaderboard-section" style={{ padding: '20px' }}>
                    {loading ? (
                        <div className="loading" style={{ textAlign: 'center', padding: '40px' }}>
                            Loading leaderboard...
                        </div>
                    ) : (
                        <div className="products-grid">
                            {products.length > 0 ? (
                                products.map((product, index) => (
                                    <div key={product.productId} className="product-card" style={{ position: 'relative' }}>
                                        <div className="rank-badge" style={{
                                            position: 'absolute',
                                            top: '10px',
                                            left: '10px',
                                            zIndex: 10,
                                            background: 'rgba(255,255,255,0.9)',
                                            padding: '5px 10px',
                                            borderRadius: '20px',
                                            fontWeight: 'bold',
                                            fontSize: '1.2rem',
                                            boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                                        }}>
                                            {getRankBadge(index + 1)}
                                        </div>

                                        <div className="product-image">
                                            <img
                                                src={
                                                    product.image ||
                                                    `https://via.placeholder.com/300x200/e2e8f0/64748b?text=${encodeURIComponent(product.name?.slice(0, 20) || "Product")}`
                                                }
                                                alt={product.name}
                                            />
                                        </div>

                                        <div className="product-info">
                                            <h3>{product.name}</h3>
                                            <p className="category" style={{
                                                color: '#64748b',
                                                fontSize: '0.9rem',
                                                marginBottom: '10px',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.05em'
                                            }}>
                                                {product.category}
                                            </p>

                                            <div className="vote-stats" style={{ marginBottom: '15px' }}>
                                                <span style={{ fontWeight: 'bold', color: '#2563eb' }}>
                                                    {product.totalVotes} Total Votes
                                                </span>
                                            </div>

                                            <Link to={`/product/${product.productId}`} className="btn-view">
                                                View Details
                                            </Link>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="no-products" style={{ textAlign: 'center', width: '100%', padding: '40px' }}>
                                    <p>No rankings available yet. Start voting!</p>
                                </div>
                            )}
                        </div>
                    )}
                </section>
            </main>

            <footer className="footer">
                <p>© {new Date().getFullYear()} ProductVote. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default Leaderboard;

