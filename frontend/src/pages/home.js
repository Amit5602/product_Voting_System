import React from 'react';
import { Link } from 'react-router-dom';
import TrendingProducts from '../components/TrendingProducts.jsx';

const Home = ({ user }) => {
  return (
    <div className="home-container">
      <main className="main-content">
        <section className="hero">
          <div className="hero-content">
            <h1>Decide What Launches Next</h1>
            <p>Discover the next big thing or build your own. Join the community choosing the products of tomorrow today.</p>

            <div className="hero-actions">
              <Link to="/products" className="btn-primary">Browse Innovation</Link>
              {!user && <Link to="/register" className="btn-secondary">Join Community</Link>}
            </div>
          </div>
        </section>

        <section className="features">
          <div className="section-title text-center" style={{ marginBottom: '50px' }}>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Built for Tomorrow</h2>
            <p style={{ color: 'var(--text-muted)' }}>Everything you need to discover and launch great products</p>
          </div>
          
          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon" style={{ fontSize: '2.5rem', marginBottom: '20px' }}>🗳️</div>
              <h3>Democratic Voting</h3>
              <p>Your voice matters. Upvote ideas you love and downvote those that don't hit the mark.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon" style={{ fontSize: '2.5rem', marginBottom: '20px' }}>📊</div>
              <h3>Market Intelligence</h3>
              <p>Companies gain real-time insights into what users actually want before building it.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon" style={{ fontSize: '2.5rem', marginBottom: '20px' }}>🔥</div>
              <h3>Trending Pulse</h3>
              <p>Our smart algorithm keeps you updated on the hottest products of the week.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon" style={{ fontSize: '2.5rem', marginBottom: '20px' }}>🤝</div>
              <h3>Direct Feedback</h3>
              <p>Connect communities with creators to bridge the gap between ideas and execution.</p>
            </div>
          </div>
        </section>

        <TrendingProducts />
      </main>

      <footer className="footer" style={{ 
        padding: '60px 20px', 
        textAlign: 'center', 
        background: 'var(--card)',
        borderTop: '1px solid var(--border)',
        marginTop: '80px'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ marginBottom: '20px' }}>ProductVote</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>The ultimate platform for product discovery and community-driven ranking.</p>
          <p>© {new Date().getFullYear()} ProductVote. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
