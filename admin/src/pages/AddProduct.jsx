import React, { useState } from 'react';
import { adminApi } from '../services/api';
import { Upload, CheckCircle2, AlertTriangle } from 'lucide-react';

const AddProduct = () => {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    price: '',
    stock: '',
    adminPhone: '',
    adminEmail: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!imageFile) {
      setErrorMsg('Please upload a product image.');
      return;
    }

    setLoading(true);

    const submissionData = new FormData();
    submissionData.append('name', formData.name);
    submissionData.append('category', formData.category);
    submissionData.append('description', formData.description);
    submissionData.append('price', formData.price);
    submissionData.append('stock', formData.stock);
    submissionData.append('adminPhone', formData.adminPhone);
    submissionData.append('adminEmail', formData.adminEmail);
    submissionData.append('image', imageFile);

    try {
      await adminApi.createProduct(submissionData);
      setSuccessMsg('Product added successfully and is now visible to customers!');
      // Clear form
      setFormData({
        name: '',
        category: '',
        description: '',
        price: '',
        stock: '',
        adminPhone: '',
        adminEmail: ''
      });
      setImageFile(null);
      setImagePreview(null);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Add New Product</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Fill out the details to list a new item</p>
        </div>
      </div>

      {successMsg && (
        <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '20px' }}>
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '20px' }}>
          <AlertTriangle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group form-grid-full">
            <label className="form-label" htmlFor="name">Product Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              className="form-control"
              placeholder="e.g. Acoustic Elite Headphones"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="category">Category *</label>
            <select
              id="category"
              name="category"
              className="form-control"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>
              <option value="Electronics">Electronics</option>
              <option value="Footwear">Footwear</option>
              <option value="Accessories">Accessories</option>
              <option value="Clothing">Clothing</option>
              <option value="Home & Living">Home & Living</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="price">Price ($) *</label>
            <input
              type="number"
              id="price"
              name="price"
              step="0.01"
              min="0.01"
              className="form-control"
              placeholder="99.99"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="stock">Stock *</label>
            <input
              type="number"
              id="stock"
              name="stock"
              min="0"
              className="form-control"
              placeholder="50"
              value={formData.stock}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="adminPhone">Admin Phone Number *</label>
            <input
              type="text"
              id="adminPhone"
              name="adminPhone"
              className="form-control"
              placeholder="+1987654321"
              value={formData.adminPhone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="adminEmail">Admin Email *</label>
            <input
              type="email"
              id="adminEmail"
              name="adminEmail"
              className="form-control"
              placeholder="admin@ecommerce.com"
              value={formData.adminEmail}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group form-grid-full">
            <label className="form-label" htmlFor="description">Product Description</label>
            <textarea
              id="description"
              name="description"
              className="form-control"
              placeholder="Write a clear, detailed product description here..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-group form-grid-full">
            <label className="form-label">Product Image *</label>
            <div 
              className="file-upload-wrapper"
              onClick={() => document.getElementById('image-upload-input').click()}
            >
              <Upload className="file-upload-icon" style={{ margin: '0 auto 0.75rem' }} />
              <p className="file-upload-text">
                {imageFile ? `Selected: ${imageFile.name}` : <>Drag & drop or <span>browse</span> to upload</>}
              </p>
              <input
                type="file"
                id="image-upload-input"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleImageChange}
              />
            </div>
            {imagePreview && (
              <div style={{ textAlign: 'center' }}>
                <img src={imagePreview} alt="Preview" className="file-preview" />
              </div>
            )}
          </div>
        </div>

        <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Submitting...' : 'Add Product'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
