import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API_BASE_URL from '..\apiConfig';

const TrendingProducts = () => {
    const [trending, setTrending] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchTrending = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/products/trending`);
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                const data = await response.json();
                setTrending(data);
            } catch (err) {
                console.error('Error fetching trending products:', err);
                setError('Failed to load trending products.');
            } finally {
                setLoading(false);
            }
        };

        fetchTrending();
    }, []);

    if (loading || error || trending.length === 0) return null;

    return (
        <section className="trending-section animate-fade-in">
            <div className="section-header-row">
                <h2 className="section-title">Trending Today <span className="icon-fire">🔥</span></h2>
            </div>

            <div className="trending-grid">
                {trending.map((product, index) => (
                    <div key={product._id} className="glass-card trending-card">
                        <div className="trending-rank">#{index + 1}</div>
                        
                        <div className="trending-image-container">
                            {product.images && product.images.length > 0 ? (
                                <img src={product.images[0]} alt={product.name} className="trending-img" />
                            ) : (
                                <div className="placeholder-img">
                                    <span>{product.name.charAt(0)}</span>
                                </div>
                            )}
                        </div>
                        
                        <div className="trending-info">
                            <h3 className="product-name">{product.name}</h3>
                            <p className="product-category">
                                {product.category?.title || 'Uncategorized'}
                            </p>
                            
                            <div className="trending-footer">
                                <span className="vote-indicator">
                                    <strong>{product.totalVotes}</strong> votes
                                </span>
                                <Link to={`/product/${product._id}`} className="btn-view">
                                    Details
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default TrendingProducts;
