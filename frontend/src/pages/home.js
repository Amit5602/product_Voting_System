import React from 'react';
import { Link } from 'react-router-dom';
import TrendingProducts from '../components/TrendingProducts.jsx';

const Home = ({ user }) => {
  return (
    <div className="home-container animate-fade-in">
      <main className="main-content">
        <section className="hero">
          <div className="hero-content">
            <h1>Decide What <span className="text-gradient">Launches Next</span></h1>
            <p>Discover the next big thing or build your own. Join the community choosing the products of tomorrow today.</p>

            <div className="hero-actions">
              <Link to="/products" className="btn-primary">Browse Innovation</Link>
              {!user && <Link to="/register" className="btn-secondary">Join Community</Link>}
            </div>
          </div>
        </section>

        <section className="features-section">
          <div className="section-header text-center">
            <h2 className="section-title">Built for Tomorrow</h2>
            <p className="section-subtitle">Everything you need to discover and launch great products</p>
          </div>
          
          <div className="feature-grid">
            <div className="feature-card glass-card">
              <div className="feature-icon">🗳️</div>
              <h3>Democratic Voting</h3>
              <p>Your voice matters. Upvote ideas you love and downvote those that don't hit the mark.</p>
            </div>

            <div className="feature-card glass-card">
              <div className="feature-icon">📊</div>
              <h3>Market Intelligence</h3>
              <p>Companies gain real-time insights into what users actually want before building it.</p>
            </div>

            <div className="feature-card glass-card">
              <div className="feature-icon">🔥</div>
              <h3>Trending Pulse</h3>
              <p>Our smart algorithm keeps you updated on the hottest products of the week.</p>
            </div>

            <div className="feature-card glass-card">
              <div className="feature-icon">🤝</div>
              <h3>Direct Feedback</h3>
              <p>Connect communities with creators to bridge the gap between ideas and execution.</p>
            </div>
          </div>
        </section>

        <TrendingProducts />
      </main>

      <footer className="footer-premium glass">
        <div className="footer-content">
          <h2 className="footer-logo">Product<span>Vote</span></h2>
          <p className="footer-tagline">The ultimate platform for product discovery and community-driven ranking.</p>
          <div className="footer-bottom-text">
            © {new Date().getFullYear()} ProductVote. Building the Future.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
