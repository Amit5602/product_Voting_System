import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const TrendingProducts = () => {
    const [trending, setTrending] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchTrending = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/products/trending');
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
        <section className="trending-section">
            <div className="section-header" style={{ display: 'flex', alignItems: 'center', marginBottom: '30px', border: 'none', background: 'none' }}>
                <h2 style={{ fontSize: '2rem' }}>Trending Now</h2>
                <span style={{ fontSize: '2rem', marginLeft: '15px' }}>🔥</span>
            </div>

            <div className="trending-grid">
                {trending.map((product, index) => (
                    <div key={product._id} className="trending-card">
                        <div className="trending-rank">#{index + 1}</div>
                        
                        {product.images && product.images.length > 0 && (
                            <div className="product-image" style={{ borderRadius: '8px', marginBottom: '15px', height: '140px' }}>
                                <img src={product.images[0]} alt={product.name} />
                            </div>
                        )}
                        
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>{product.name}</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '15px' }}>
                            {product.category?.title || 'Uncategorized'}
                        </p>
                        
                        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: '700', color: 'var(--primary)', fontSize: '1.1rem' }}>
                                {product.totalVotes} <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>votes</span>
                            </span>
                            <Link to={`/product/${product._id}`} className="btn-primary" style={{ padding: '6px 16px', fontSize: '0.9rem' }}>
                                View
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default TrendingProducts;
