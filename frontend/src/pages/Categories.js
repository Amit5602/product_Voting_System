import API_BASE_URL from '..\apiConfig';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Categories = ({ user }) => {

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/categories`);

        if (!response.ok) {
          throw new Error(`HTTP error! status:${response.status}`);
        }

        const data = await response.json();

        if (isMounted) {
          setCategories(data.data || data.categories || data);
        }

      } catch (err) {
        console.error("Error fetching categories:", err);
        if (isMounted) setError("Server not responding");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return <div className="loading">Loading categories...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="categories-container">
      <div className="categories-header">
        <h1>Product Categories</h1>
        <p>Browse categorized products and review upcoming innovations</p>
      </div>

      <div className="categories-grid">
        {Array.isArray(categories) && categories.map(category => (
          <div key={category._id} className="category-card">
            <div className="category-info">
              <h2>{category.title}</h2>
              {category.description && <p>{category.description}</p>}
            </div>

            <div className="category-actions">
              <Link to={`/category/${category._id}/products`} className="btn-primary">
                View Products
              </Link>

              <Link to={`/category/${category._id}/subcategories`} className="btn-secondary">
                View Subcategories
              </Link>
            </div>
          </div>
        ))}
      </div>

      {Array.isArray(categories) && categories.length === 0 && (
        <div className="no-categories">
          <h3>No categories found</h3>
          <p>Categories are currently being updated. Please revisit in a while.</p>
        </div>
      )}

      <div className="back-to-home">
        <Link to="/" className="btn-secondary">← Back to Home</Link>
      </div>
    </div>
  );
};

export default Categories;

