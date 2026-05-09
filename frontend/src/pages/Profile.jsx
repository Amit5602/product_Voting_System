import API_BASE_URL from '..\apiConfig';
import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';

const Profile = ({ user }) => {
    const [profileData, setProfileData] = useState(null);
    const [votesData, setVotesData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user]);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) throw new Error("No token found");

            const [profileRes, votesRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/users/profile`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                fetch(`${API_BASE_URL}/api/users/votes`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);

            if (!profileRes.ok || !votesRes.ok) {
                throw new Error('Failed to fetch profile data');
            }

            const profile = await profileRes.json();
            const votes = await votesRes.json();

            setProfileData(profile);
            setVotesData(votes.votes || []);
        } catch (err) {
            console.error(err);
            setError('Could not load profile data.');
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return <Navigate to="/login" />;
    }

    if (loading) return <div className="loading">Loading Profile...</div>;
    if (error) return <div className="error">{error}</div>;

    return (
        <div className="dashboard-container">
            <main className="dashboard-content">
                <div className="dashboard-card" style={{ marginBottom: '30px' }}>
                    <h2>User Profile</h2>
                    <div className="profile-info" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <p><strong>Name:</strong> {profileData?.user?.name}</p>
                        <p><strong>Email:</strong> {profileData?.user?.email}</p>
                        <p><strong>Role:</strong> <span style={{ textTransform: 'capitalize' }}>{profileData?.user?.role}</span></p>
                        {profileData?.user?.companyName && (
                            <p><strong>Company:</strong> {profileData.user.companyName}</p>
                        )}
                    </div>
                </div>

                {/* Created Products Section */}
                {profileData?.user?.role === 'company' && (
                    <div className="dashboard-card" style={{ marginBottom: '30px' }}>
                        <h2>Products Created ({profileData?.createdProducts?.length || 0})</h2>
                        {profileData?.createdProducts?.length > 0 ? (
                            <div className="products-grid">
                                {profileData.createdProducts.map(product => (
                                    <div key={product._id} className="product-card" style={{ padding: '20px', backgroundColor: 'var(--card)' }}>
                                        <h3>{product.name}</h3>
                                        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '10px' }}>
                                            Status: <span className={`status ${product.status}`}>{product.status}</span>
                                        </p>
                                        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '15px' }}>
                                            Added on: {new Date(product.createdAt).toLocaleDateString()}
                                        </p>
                                        <Link to={`/product/${product._id}`} className="btn-view" style={{ display: 'block', textAlign: 'center' }}>
                                            View Details
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p style={{ color: 'var(--muted)' }}>You haven't created any products yet.</p>
                        )}
                    </div>
                )}

                {/* Voted Products Section */}
                <div className="dashboard-card">
                    <h2>Products Voted On ({votesData.length})</h2>
                    {votesData.length > 0 ? (
                        <div className="products-grid">
                            {votesData.map(vote => (
                                <div key={vote._id} className="product-card" style={{ padding: '20px', backgroundColor: 'var(--card)', borderTop: vote.voteType === 'upvote' ? '3px solid var(--success)' : '3px solid var(--danger)' }}>
                                    <h3>{vote.product?.name}</h3>
                                    <p style={{ fontWeight: 'bold', margin: '10px 0', color: vote.voteType === 'upvote' ? 'var(--success)' : 'var(--danger)' }}>
                                        {vote.voteType === 'upvote' ? '👍 Voted Up' : '👎 Voted Down'}
                                    </p>
                                    <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '15px' }}>
                                        Voted on: {new Date(vote.createdAt).toLocaleDateString()}
                                    </p>
                                    <Link to={`/product/${vote.product?._id}`} className="btn-view" style={{ display: 'block', textAlign: 'center' }}>
                                        View Product
                                    </Link>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: 'var(--muted)' }}>You haven't voted on any products yet.</p>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Profile;

