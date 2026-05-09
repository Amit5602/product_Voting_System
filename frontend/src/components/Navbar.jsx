import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ user, logout }) => {
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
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
        <header className={`header glass ${scrolled ? 'scrolled' : ''}`}>
            <div className="nav-container">
                <div className="nav-logo">
                    <Link to="/" className="text-gradient">
                        Product<span>Vote</span>
                    </Link>
                </div>

                <nav className="nav-links">
                    <div className="main-nav">
                        <Link to="/products" className="nav-item">Products</Link>
                        <Link to="/categories" className="nav-item">Categories</Link>
                        <Link to="/leaderboard" className="nav-item">Leaderboard</Link>
                    </div>

                    <div className="nav-actions">
                        {user ? (
                            <div className="user-menu">
                                {user.role === 'admin' && (
                                    <Link to="/admin/dashboard" className="badge-admin">Admin</Link>
                                )}
                                <Link to="/profile" className="profile-link">
                                    {user.name}
                                </Link>
                                <button onClick={logout} className="logout-btn">Logout</button>
                            </div>
                        ) : (
                            <div className="auth-btns">
                                <Link to="/login" className="login-link">Login</Link>
                                <Link to="/register" className="btn-primary">Get Started</Link>
                            </div>
                        )}

                        <button
                            onClick={toggleTheme}
                            className="theme-toggle"
                            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
                        >
                            {theme === 'light' ? '☾' : '☼'}
                        </button>
                    </div>
                </nav>
            </div>
        </header>
    );
};

export default Navbar;
