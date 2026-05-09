import API_BASE_URL from '../apiConfig';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const CreateProduct = ({ user }) => {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    subcategory: '',
    targetMarket: '',
    launchDate: '',
    features: ['']
  });

  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || user.role !== "company") {
      navigate("/");
      return;
    }
    fetchCategories();
  }, [user]);

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/categories`);

      if (!res.ok) throw new Error("Failed to load categories");

      const data = await res.json();
      setCategories(data.data || data.categories || data);

    } catch (err) {
      console.error(err);
      setError("Unable to load categories");
    }
  };

  const fetchSubcategories = async (categoryId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/subcategories/category/${categoryId}`);

      if (!res.ok) throw new Error("Failed to load subcategories");

      const data = await res.json();
      setSubcategories(data.data || data.subcategories || data);

    } catch (err) {
      console.error(err);
      setError("Unable to load subcategories");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (name === "category") {
      setFormData(prev => ({ ...prev, subcategory: '' }));
      fetchSubcategories(value);
    }
  };

  const handleFeatureChange = (index, value) => {
    const newFeatures = [...formData.features];
    newFeatures[index] = value;

    setFormData(prev => ({
      ...prev,
      features: newFeatures
    }));
  };

  const addFeature = () => {
    setFormData(prev => ({
      ...prev,
      features: [...prev.features, ""]
    }));
  };

  const removeFeature = (index) => {
    const updated = formData.features.filter((_, i) => i !== index);

    setFormData(prev => ({
      ...prev,
      features: updated.length ? updated : [""]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE_URL}/api/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token || ""}`
        },
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
          launchDate: new Date(formData.launchDate),
          features: formData.features.filter(f => f && f.trim().length > 0)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Product creation failed");
      }

      navigate("/dashboard");

    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to create product");
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== "company") {
    return <div className="error-message">Access denied. Company account required.</div>;
  }

  return (
    <div className="create-product-container">
      <div className="create-product-card">
        <h2>Create New Product</h2>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Product Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Price (₹) *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label>Launch Date *</label>
              <input
                type="date"
                name="launchDate"
                value={formData.launchDate}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select Category</option>
                {Array.isArray(categories) && categories.map(cat => (
                  <option key={cat._id} value={cat._id}>
                    {cat.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Subcategory *</label>
              <select
                name="subcategory"
                value={formData.subcategory}
                onChange={handleChange}
                required
                disabled={!formData.category}
              >
                <option value="">Select Subcategory</option>
                {Array.isArray(subcategories) && subcategories.map(sub => (
                  <option key={sub._id} value={sub._id}>
                    {sub.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Target Market *</label>
            <input
              type="text"
              name="targetMarket"
              value={formData.targetMarket}
              onChange={handleChange}
              placeholder="e.g. Students, Professionals"
              required
            />
          </div>

          <div className="form-group">
            <label>Features</label>

            {formData.features.map((feature, index) => (
              <div key={index} className="feature-input">
                <input
                  type="text"
                  value={feature}
                  onChange={(e) => handleFeatureChange(index, e.target.value)}
                  placeholder="Enter feature"
                />

                <button
                  type="button"
                  className="btn-remove"
                  onClick={() => removeFeature(index)}
                >
                  Remove
                </button>
              </div>
            ))}

            <button type="button" className="btn-add-feature" onClick={addFeature}>
              + Add Feature
            </button>
          </div>

          <div className="form-actions">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? "Creating..." : "Create Product"}
            </button>

            <button type="button" className="btn-secondary" onClick={() => navigate("/dashboard")}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProduct;

