import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ user, logout }) => {
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        if (theme === 'dark') {
            document.body.classList.add('dark');
        } else {
            document.body.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const toggleTheme = () => {
        setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
    };

    return (
        <header className={`header ${scrolled ? 'scrolled' : ''}`}>
            <div className="nav-container">
                <div className="nav-logo">
                    <Link to="/">
                        <span>Product</span>Vote
                    </Link>
                </div>

                <nav className="nav-links">
                    <Link to="/products" className="nav-item">Products</Link>
                    <Link to="/categories" className="nav-item">Categories</Link>
                    <Link to="/leaderboard" className="nav-item">Leaderboard</Link>

                    {user ? (
                        <div className="user-menu">
                            {user.role === 'admin' && (
                                <Link to="/admin/dashboard" className="admin-link">Admin Area</Link>
                            )}
                            {user.role === 'company' && (
                                <Link to="/create-product" className="company-link">Add Product</Link>
                            )}
                            <Link to="/profile" className="profile-link">
                                {user.name}
                            </Link>
                            <button onClick={logout} className="logout-btn">Logout</button>
                        </div>
                    ) : (
                        <div className="auth-btns">
                            <Link to="/login" className="login-link">Login</Link>
                            <Link to="/register" className="btn-primary register-btn">Sign Up</Link>
                        </div>
                    )}

                    <button
                        onClick={toggleTheme}
                        className="theme-toggle"
                        title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
                    >
                        {theme === 'light' ? '🌙' : '☀️'}
                    </button>
                </nav>
            </div>
        </header>
    );
};

export default Navbar;
