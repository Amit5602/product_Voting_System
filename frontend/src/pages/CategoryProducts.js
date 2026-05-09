import API_BASE_URL from '..\apiConfig';
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

const CategoryProducts = ({ user }) => {
  const { categoryId } = useParams();

  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* ---------------- FETCH CATEGORY + SUBCATEGORY ---------------- */

  useEffect(() => {
    let isMounted = true;

    const fetchCategoryData = async () => {
      try {
        setLoading(true);

        const [categoryRes, subRes] = await Promise.all([
          fetch(`http://localhost:5000/api/categories/${categoryId}`),
          fetch(`http://localhost:5000/api/subcategories/category/${categoryId}`)
        ]);

        if (!categoryRes.ok || !subRes.ok) {
          throw new Error("Failed to load category");
        }

        const categoryData = await categoryRes.json();
        const subData = await subRes.json();

        if (isMounted) {
          setCategory(categoryData.data || categoryData);
          setSubcategories(subData.data || subData);
        }

      } catch (err) {
        console.error(err);
        if (isMounted) setError("Unable to load category");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCategoryData();

    return () => { isMounted = false; };
  }, [categoryId]);


  /* ---------------- FETCH PRODUCTS ---------------- */

  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);

        let url = selectedSubcategory
          ? `http://localhost:5000/api/products/subcategory/${selectedSubcategory}`
          : `http://localhost:5000/api/products/category/${categoryId}`;

        const res = await fetch(url);

        if (!res.ok) {
          throw new Error("Products fetch failed");
        }

        const data = await res.json();

        if (isMounted) {
          setProducts(data.products || data.data || data);
        }

      } catch (err) {
        console.error(err);
        if (isMounted) setError("Unable to load products");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (categoryId) fetchProducts();

    return () => { isMounted = false; };

  }, [categoryId, selectedSubcategory]);


  /* ---------------- VOTE ---------------- */

  const handleVote = async (productId, voteType) => {

    if (!user) {
      alert("Please login to vote");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/votes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          productId,
          voteType,
          userId: user._id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Vote failed");
        return;
      }

      // Refresh products (backend correct count dega)
      setSelectedSubcategory(prev => prev); // trigger refetch

    } catch (err) {
      console.error(err);
      alert("Voting failed. Try again.");
    }
  };


  /* ---------------- UI STATES ---------------- */

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }


  /* ---------------- UI ---------------- */

  return (
    <div className="category-products-container">

      <div className="category-header">
        <h1>{category?.title || "Category Products"}</h1>
        {category?.description && <p>{category.description}</p>}

        {Array.isArray(subcategories) && subcategories.length > 0 && (
          <div className="subcategory-filter">
            <label>Filter by Subcategory:</label>
            <select
              value={selectedSubcategory}
              onChange={(e) => setSelectedSubcategory(e.target.value)}
            >
              <option value="">All Subcategories</option>
              {subcategories.map(sub => (
                <option key={sub._id} value={sub._id}>
                  {sub.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>


      <div className="products-grid">

        {Array.isArray(products) && products.length > 0 ? (

          products.map(product => (
            <div key={product._id} className="product-card">

              <div className="product-image">
                <img
                  src={
                    product.images?.[0] ||
                    `https://via.placeholder.com/300x200/e2e8f0/64748b?text=${encodeURIComponent(product.name?.slice(0,20) || "Product")}`
                  }
                  alt={product.name}
                />
              </div>

              <div className="product-info">
                <h3>{product.name}</h3>
                <p className="company">
                  {product.company?.companyName || product.company?.name}
                </p>
                <p className="price">₹{product.price}</p>
                <p className="subcategory">{product.subcategory?.title}</p>

                <div className="vote-stats">
                  <span>👍 {product.upvotes || 0}</span>
                  <span>👎 {product.downvotes || 0}</span>
                  <span>Total: {product.totalVotes || 0}</span>
                </div>

                <div className="product-actions">

                  {product.status === "voting" && (
                    <div className="vote-buttons">
                      <button
                        onClick={() => handleVote(product._id, "upvote")}
                        className="btn-upvote"
                      >
                        👍 Upvote
                      </button>

                      <button
                        onClick={() => handleVote(product._id, "downvote")}
                        className="btn-downvote"
                      >
                        👎 Downvote
                      </button>
                    </div>
                  )}

                  <Link to={`/product/${product._id}`} className="btn-view">
                    View Details
                  </Link>

                </div>
              </div>
            </div>
          ))

        ) : (

          <div className="no-products">
            <h3>No products available in this category</h3>
            <p>Please check back later for upcoming products.</p>

            {user?.role === "company" && (
              <Link to="/create-product" className="btn-primary">
                Create Product
              </Link>
            )}
          </div>

        )}
      </div>

      <div className="back-to-categories">
        <Link to="/categories" className="btn-secondary">
          ← Back to Categories
        </Link>
      </div>

    </div>
  );
};

export default CategoryProducts;

