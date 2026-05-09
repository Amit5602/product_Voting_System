import API_BASE_URL from '../apiConfig';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';

/* ── Sidebar nav items ─────────────────────────────────── */
const NAV_ITEMS = [
    { id: 'dashboard',  icon: '🏠', label: 'Dashboard'     },
    { id: 'products',   icon: '📦', label: 'Products'       },
    { id: 'images',     icon: '🖼️',  label: 'Media / Images' },
    { id: 'categories', icon: '🏷️', label: 'Categories'    },
    { id: 'users',      icon: '👥', label: 'Users'          },
    { id: 'votes',      icon: '🗳️', label: 'Votes'          },
    { id: 'analytics',  icon: '📊', label: 'Analytics'      },
    { id: 'settings',   icon: '⚙️', label: 'Settings'       },
];

const API = API_BASE_URL;

/* ═══════════════════════════════════════════════════════ */
const AdminDashboard = ({ user }) => {
    const navigate = useNavigate();
    const [active, setActive] = useState('dashboard');
    const [analytics, setAnalytics]   = useState(null);
    const [products, setProducts]     = useState([]);
    const [users, setUsers]           = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading]       = useState(true);
    const [error, setError]           = useState(null);

    /* Image management state */
    const [selectedProduct, setSelectedProduct] = useState('');
    const [imageUrl, setImageUrl]     = useState('');
    const [imageFile, setImageFile]   = useState(null);
    const [imageMsg, setImageMsg]     = useState('');
    const [uploadLoading, setUploadLoading] = useState(false);

    /* Settings state */
    const [settings, setSettings] = useState({
        siteName: 'ProductVote',
        allowRegistration: true,
        requireApproval: true,
        maintenanceMode: false,
        maxVotesPerUser: 10,
        featuredCategory: '',
    });
    const [settingsSaved, setSettingsSaved] = useState(false);

    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!user || user.role !== 'admin') { navigate('/login'); return; }
        fetchAll();
    }, [user, navigate]);

    const authHeaders = () => ({
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
    });

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [aRes, pRes, uRes, cRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/admin/analytics`, { headers: authHeaders() }),
                fetch(`${API_BASE_URL}/api/products`),
                fetch(`${API_BASE_URL}/api/admin/users`, { headers: authHeaders() }),
                fetch(`${API_BASE_URL}/api/categories`),
            ]);
            if (aRes.ok) setAnalytics(await aRes.json());
            if (pRes.ok) { const d = await pRes.json(); setProducts(d.products || d.data || d || []); }
            if (uRes.ok) { const d = await uRes.json(); setUsers(d.users || d.data || d || []); }
            if (cRes.ok) { const d = await cRes.json(); setCategories(d.data || d.categories || d || []); }
        } catch (e) { setError(e.message); }
        finally    { setLoading(false); }
    };

    /* ── product status update ─────────────────────────── */
    const updateProductStatus = async (id, status) => {
        try {
            await fetch(`${API}/api/admin/products/${id}/status`, {
                method: 'PUT',
                headers: authHeaders(),
                body: JSON.stringify({ status })
            });
            fetchAll();
        } catch {}
    };

    /* ── image upload ──────────────────────────────────── */
    const handleImageUpload = async (e) => {
        e.preventDefault();
        if (!selectedProduct) { setImageMsg('⚠️ Please select a product first.'); return; }
        setUploadLoading(true); setImageMsg('');
        try {
            if (imageFile) {
                /* File upload via multipart */
                const fd = new FormData();
                fd.append('image', imageFile);
                const res = await fetch(`${API}/api/admin/products/${selectedProduct}/upload-image`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${token}` },
                    body: fd
                });
                const d = await res.json();
                setImageMsg(res.ok ? '✅ Image uploaded successfully!' : `❌ ${d.message}`);
            } else if (imageUrl.trim()) {
                /* URL-based image add */
                const product = products.find(p => p._id === selectedProduct);
                const updatedImages = [...(product?.images || []), imageUrl.trim()];
                const res = await fetch(`${API}/api/admin/products/${selectedProduct}`, {
                    method: 'PUT',
                    headers: authHeaders(),
                    body: JSON.stringify({ images: updatedImages })
                });
                const d = await res.json();
                setImageMsg(res.ok ? '✅ Image URL added successfully!' : `❌ ${d.message}`);
            } else {
                setImageMsg('⚠️ Please provide an image file or URL.');
            }
            setImageUrl(''); setImageFile(null);
            fetchAll();
        } catch (err) { setImageMsg('❌ Upload failed: ' + err.message); }
        finally { setUploadLoading(false); }
    };

    const removeImage = async (productId, imgIndex) => {
        const product = products.find(p => p._id === productId);
        if (!product) return;
        const updatedImages = product.images.filter((_, i) => i !== imgIndex);
        try {
            await fetch(`${API}/api/admin/products/${productId}`, {
                method: 'PUT',
                headers: authHeaders(),
                body: JSON.stringify({ images: updatedImages })
            });
            fetchAll();
        } catch {}
    };

    /* ── settings save ─────────────────────────────────── */
    const saveSettings = (e) => {
        e.preventDefault();
        setSettingsSaved(true);
        setTimeout(() => setSettingsSaved(false), 2500);
    };

    /* ── RENDER SECTIONS ───────────────────────────────── */

    const renderDashboard = () => (
        <div className="adm-section">
            <h2 className="adm-section-title">📊 Overview</h2>
            <div className="adm-stat-row">
                {[
                    { label: 'Total Users',    value: analytics?.totalUsers    ?? '—', color: '#3b82f6', icon: '👥' },
                    { label: 'Total Products', value: analytics?.totalProducts ?? '—', color: '#10b981', icon: '📦' },
                    { label: 'Total Votes',    value: analytics?.totalVotes    ?? '—', color: '#8b5cf6', icon: '🗳️' },
                    { label: 'Categories',     value: categories.length,               color: '#f59e0b', icon: '🏷️' },
                ].map(s => (
                    <div key={s.label} className="adm-stat-card">
                        <span className="adm-stat-icon">{s.icon}</span>
                        <div>
                            <p className="adm-stat-label">{s.label}</p>
                            <p className="adm-stat-value" style={{ color: s.color }}>{s.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {analytics?.votesByCategory?.length > 0 && (
                <div className="adm-card" style={{ marginTop: 28 }}>
                    <h3 className="adm-card-title">Votes by Category</h3>
                    <div style={{ height: 280 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.votesByCategory}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} />
                                <Tooltip />
                                <Bar dataKey="votes" fill="#6366f1" radius={[6,6,0,0]} barSize={36} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            <div className="adm-card" style={{ marginTop: 28 }}>
                <h3 className="adm-card-title">🏆 Most Voted Products</h3>
                {analytics?.topProducts?.length > 0 ? (
                    <table className="adm-table">
                        <thead><tr><th>#</th><th>Product</th><th>Votes</th><th>Status</th></tr></thead>
                        <tbody>
                            {analytics.topProducts.map((p, i) => (
                                <tr key={p._id}>
                                    <td style={{ color: i < 3 ? '#f59e0b' : '#64748b', fontWeight: 700 }}>#{i+1}</td>
                                    <td>{p.name}</td>
                                    <td><strong>{p.totalVotes}</strong></td>
                                    <td><span className={`adm-badge ${p.status}`}>{p.status}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : <p className="adm-empty">No voted products yet.</p>}
            </div>
        </div>
    );

    const renderProducts = () => (
        <div className="adm-section">
            <h2 className="adm-section-title">📦 Product Management</h2>
            <div className="adm-card">
                <table className="adm-table">
                    <thead>
                        <tr><th>Name</th><th>Category</th><th>Status</th><th>Votes</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        {products.map(p => (
                            <tr key={p._id}>
                                <td style={{ fontWeight: 600 }}>{p.name}</td>
                                <td>{p.category?.title || '—'}</td>
                                <td><span className={`adm-badge ${p.status}`}>{p.status}</span></td>
                                <td>{p.totalVotes || 0}</td>
                                <td className="adm-actions-cell">
                                    {p.status !== 'voting' && (
                                        <button className="adm-btn adm-btn-green" onClick={() => updateProductStatus(p._id, 'voting')}>
                                            ✅ Approve
                                        </button>
                                    )}
                                    {p.status !== 'launched' && (
                                        <button className="adm-btn adm-btn-blue" onClick={() => updateProductStatus(p._id, 'launched')}>
                                            🚀 Launch
                                        </button>
                                    )}
                                    {p.status !== 'cancelled' && (
                                        <button className="adm-btn adm-btn-red" onClick={() => updateProductStatus(p._id, 'cancelled')}>
                                            ✖ Cancel
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {products.length === 0 && <p className="adm-empty">No products found.</p>}
            </div>
        </div>
    );

    const renderImages = () => {
        const prodWithImages = products.filter(p => p.images && p.images.length > 0);
        return (
            <div className="adm-section">
                <h2 className="adm-section-title">🖼️ Media / Image Management</h2>

                {/* Upload Panel */}
                <div className="adm-card" style={{ marginBottom: 28 }}>
                    <h3 className="adm-card-title">Add Image to Product</h3>
                    <form onSubmit={handleImageUpload} className="adm-image-form">
                        <div className="adm-form-row">
                            <label>Select Product</label>
                            <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)} required>
                                <option value="">— Choose a product —</option>
                                {products.map(p => (
                                    <option key={p._id} value={p._id}>{p.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="adm-form-row">
                            <label>Upload Image File</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={e => { setImageFile(e.target.files[0]); setImageUrl(''); }}
                            />
                        </div>

                        <div className="adm-form-divider">— OR paste image URL —</div>

                        <div className="adm-form-row">
                            <label>Image URL</label>
                            <input
                                type="url"
                                placeholder="https://example.com/image.jpg"
                                value={imageUrl}
                                onChange={e => { setImageUrl(e.target.value); setImageFile(null); }}
                            />
                        </div>

                        {imageUrl && (
                            <div className="adm-img-preview">
                                <img src={imageUrl} alt="preview" />
                            </div>
                        )}

                        <button type="submit" className="adm-btn adm-btn-primary" disabled={uploadLoading}>
                            {uploadLoading ? '⏳ Uploading...' : '📤 Add Image'}
                        </button>
                        {imageMsg && <p className="adm-img-msg">{imageMsg}</p>}
                    </form>
                </div>

                {/* Existing Images Gallery */}
                <div className="adm-card">
                    <h3 className="adm-card-title">Product Image Gallery</h3>
                    {prodWithImages.length === 0 ? (
                        <p className="adm-empty">No product images yet. Add some above!</p>
                    ) : prodWithImages.map(p => (
                        <div key={p._id} style={{ marginBottom: 24 }}>
                            <h4 style={{ marginBottom: 12, color: '#1e293b' }}>{p.name}</h4>
                            <div className="adm-img-gallery">
                                {p.images.map((img, idx) => (
                                    <div key={idx} className="adm-img-thumb">
                                        <img src={img.startsWith('http') ? img : `${API}/${img}`} alt={`${p.name} ${idx+1}`} />
                                        <button
                                            className="adm-img-remove"
                                            onClick={() => removeImage(p._id, idx)}
                                            title="Remove image"
                                        >✕</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const renderCategories = () => (
        <div className="adm-section">
            <h2 className="adm-section-title">🏷️ Categories</h2>
            <div className="adm-card">
                <table className="adm-table">
                    <thead><tr><th>Title</th><th>Description</th></tr></thead>
                    <tbody>
                        {categories.map(c => (
                            <tr key={c._id}>
                                <td style={{ fontWeight: 600 }}>{c.title}</td>
                                <td>{c.description || '—'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {categories.length === 0 && <p className="adm-empty">No categories found.</p>}
            </div>
        </div>
    );

    const renderUsers = () => (
        <div className="adm-section">
            <h2 className="adm-section-title">👥 User Management</h2>
            <div className="adm-card">
                <table className="adm-table">
                    <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u._id}>
                                <td style={{ fontWeight: 600 }}>{u.name}</td>
                                <td>{u.email}</td>
                                <td><span className={`adm-badge ${u.role}`}>{u.role}</span></td>
                                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {users.length === 0 && <p className="adm-empty">No users found.</p>}
            </div>
        </div>
    );

    const renderVotes = () => (
        <div className="adm-section">
            <h2 className="adm-section-title">🗳️ Vote Overview</h2>
            <div className="adm-stat-row">
                <div className="adm-stat-card">
                    <span className="adm-stat-icon">👍</span>
                    <div>
                        <p className="adm-stat-label">Total Upvotes</p>
                        <p className="adm-stat-value" style={{ color: '#10b981' }}>
                            {products.reduce((s, p) => s + (p.upvotes || 0), 0)}
                        </p>
                    </div>
                </div>
                <div className="adm-stat-card">
                    <span className="adm-stat-icon">👎</span>
                    <div>
                        <p className="adm-stat-label">Total Downvotes</p>
                        <p className="adm-stat-value" style={{ color: '#ef4444' }}>
                            {products.reduce((s, p) => s + (p.downvotes || 0), 0)}
                        </p>
                    </div>
                </div>
                <div className="adm-stat-card">
                    <span className="adm-stat-icon">⭐</span>
                    <div>
                        <p className="adm-stat-label">Avg Rating</p>
                        <p className="adm-stat-value" style={{ color: '#f59e0b' }}>
                            {products.length > 0
                                ? (products.reduce((s,p)=>s+(p.averageRating||0),0)/products.length).toFixed(1)
                                : '—'}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );

    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    const renderAnalytics = () => (
        <div className="adm-section">
            <h2 className="adm-section-title">📊 Depth Analytics</h2>
            
            <div className="analytics-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: 24 }}>
                
                {/* 1. Votes by Category */}
                <div className="adm-card">
                    <h3 className="adm-card-title">Votes by Category</h3>
                    <div style={{ height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics?.votesByCategory}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="votes" fill="#6366f1" radius={[6,6,0,0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 2. Status Distribution */}
                <div className="adm-card">
                    <h3 className="adm-card-title">Product Lifecycle Distribution</h3>
                    <div style={{ height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={analytics?.statusDistribution}
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {analytics?.statusDistribution?.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 3. User Growth Trend */}
                <div className="adm-card" style={{ gridColumn: '1 / -1' }}>
                    <h3 className="adm-card-title">User Onboarding Trend (Last 7 Days)</h3>
                    <div style={{ height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={analytics?.userGrowth}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Line type="monotone" dataKey="users" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 6 }} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>
        </div>
    );

    const renderSettings = () => (
        <div className="adm-section">
            <h2 className="adm-section-title">⚙️ Admin Settings</h2>

            <div className="adm-card">
                <form onSubmit={saveSettings}>
                    <h3 className="adm-card-title">🌐 Site Configuration</h3>

                    <div className="adm-form-row">
                        <label>Site Name</label>
                        <input
                            type="text"
                            value={settings.siteName}
                            onChange={e => setSettings(s => ({...s, siteName: e.target.value}))}
                        />
                    </div>

                    <div className="adm-form-row">
                        <label>Featured Category</label>
                        <select
                            value={settings.featuredCategory}
                            onChange={e => setSettings(s => ({...s, featuredCategory: e.target.value}))}
                        >
                            <option value="">None</option>
                            {categories.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                        </select>
                    </div>

                    <div className="adm-form-row">
                        <label>Max Votes Per User (per product)</label>
                        <input
                            type="number"
                            min="1" max="100"
                            value={settings.maxVotesPerUser}
                            onChange={e => setSettings(s => ({...s, maxVotesPerUser: e.target.value}))}
                        />
                    </div>

                    <h3 className="adm-card-title" style={{ marginTop: 28 }}>🔧 Toggles</h3>

                    {[
                        { key: 'allowRegistration', label: 'Allow New User Registration', icon: '👤' },
                        { key: 'requireApproval',   label: 'Require Admin Approval for Products', icon: '✅' },
                        { key: 'maintenanceMode',   label: 'Maintenance Mode (site goes offline)', icon: '🚧', danger: true },
                    ].map(toggle => (
                        <div key={toggle.key} className={`adm-toggle-row ${toggle.danger ? 'danger' : ''}`}>
                            <div>
                                <span style={{ marginRight: 8 }}>{toggle.icon}</span>
                                <strong>{toggle.label}</strong>
                            </div>
                            <label className="adm-switch">
                                <input
                                    type="checkbox"
                                    checked={settings[toggle.key]}
                                    onChange={e => setSettings(s => ({...s, [toggle.key]: e.target.checked}))}
                                />
                                <span className="adm-switch-slider"></span>
                            </label>
                        </div>
                    ))}

                    <button type="submit" className="adm-btn adm-btn-primary" style={{ marginTop: 24 }}>
                        💾 Save Settings
                    </button>
                    {settingsSaved && (
                        <span style={{ marginLeft: 14, color: '#10b981', fontWeight: 600 }}>
                            ✅ Settings saved!
                        </span>
                    )}
                </form>
            </div>

            <div className="adm-card" style={{ marginTop: 24 }}>
                <h3 className="adm-card-title">⚠️ Danger Zone</h3>
                <p style={{ color: '#64748b', marginBottom: 16, fontSize: 14 }}>
                    These actions are irreversible. Please proceed with caution.
                </p>
                <div style={{ display: 'flex', gap: 12 }}>
                    <button className="adm-btn adm-btn-red" onClick={() => alert('Feature coming soon!')}>
                        🗑️ Clear All Votes
                    </button>
                    <button className="adm-btn adm-btn-red" onClick={() => alert('Feature coming soon!')}>
                        📧 Email All Users
                    </button>
                </div>
            </div>
        </div>
    );

    const SECTIONS = {
        dashboard:  renderDashboard,
        products:   renderProducts,
        images:     renderImages,
        categories: renderCategories,
        users:      renderUsers,
        votes:      renderVotes,
        analytics:  renderAnalytics,
        settings:   renderSettings,
    };

    if (loading) return (
        <div className="adm-root">
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', flexDirection:'column', gap:16 }}>
                <div className="spinner"></div>
                <p style={{ color:'#64748b' }}>Loading admin panel...</p>
            </div>
        </div>
    );

    return (
        <div className="adm-root">
            {/* ── Left Sidebar ─── */}
            <aside className="adm-sidebar">
                <div className="adm-sidebar-brand">
                    <span className="adm-brand-icon">🗳️</span>
                    <span className="adm-brand-name">ProductVote</span>
                </div>
                <p className="adm-sidebar-label">ADMIN PANEL</p>
                <nav className="adm-nav">
                    {NAV_ITEMS.map(item => (
                        <button
                            key={item.id}
                            className={`adm-nav-item ${active === item.id ? 'active' : ''}`}
                            onClick={() => setActive(item.id)}
                        >
                            <span className="adm-nav-icon">{item.icon}</span>
                            <span className="adm-nav-label">{item.label}</span>
                        </button>
                    ))}
                </nav>
                <div className="adm-sidebar-footer">
                    <div className="adm-user-chip">
                        <span className="adm-user-avatar">👤</span>
                        <div>
                            <p className="adm-user-name">{user?.name || 'Admin'}</p>
                            <p className="adm-user-role">Administrator</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* ── Main Content ─── */}
            <main className="adm-main">
                <div className="adm-topbar">
                    <h1 className="adm-topbar-title">
                        {NAV_ITEMS.find(n => n.id === active)?.icon}{' '}
                        {NAV_ITEMS.find(n => n.id === active)?.label}
                    </h1>
                    <div className="adm-topbar-right">
                        <span className="adm-online-dot"></span>
                        <span style={{ fontSize: 13, color: '#64748b' }}>System Online</span>
                    </div>
                </div>
                <div className="adm-content">
                    {SECTIONS[active]?.()}
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;

