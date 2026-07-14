import React, { useState, useEffect } from 'react';
import { adminApi } from '../services/api';
import { Search, Edit, Trash2, X, Upload, AlertTriangle, CheckCircle2 } from 'lucide-react';

const ManageProducts = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Editing state
  const [editingProduct, setEditingProduct] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    category: '',
    description: '',
    price: '',
    stock: '',
    adminPhone: '',
    adminEmail: ''
  });
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState(null);
  const [editLoading, setEditLoading] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getProducts();
      setProducts(data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await adminApi.deleteProduct(id);
      setSuccessMsg('Product deleted successfully');
      setProducts(products.filter(p => p.id !== id));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete product');
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setEditFormData({
      name: product.name,
      category: product.category,
      description: product.description || '',
      price: product.price,
      stock: product.stock,
      adminPhone: product.adminPhone,
      adminEmail: product.adminEmail
    });
setEditImagePreview(
  product.imageUrl.startsWith('/')
    ? `${import.meta.env.VITE_API_URL.replace('/api', '')}${product.imageUrl}`
    : product.imageUrl
);    setEditImageFile(null);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    const submissionData = new FormData();
    submissionData.append('name', editFormData.name);
    submissionData.append('category', editFormData.category);
    submissionData.append('description', editFormData.description);
    submissionData.append('price', editFormData.price);
    submissionData.append('stock', editFormData.stock);
    submissionData.append('adminPhone', editFormData.adminPhone);
    submissionData.append('adminEmail', editFormData.adminEmail);
    if (editImageFile) {
      submissionData.append('image', editImageFile);
    }

    try {
      const updated = await adminApi.updateProduct(editingProduct.id, submissionData);
      setSuccessMsg('Product updated successfully!');
      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update product');
    } finally {
      setEditLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Products</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Search, edit, or delete items from the store catalog</p>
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

      <div className="table-container">
        <div className="table-header-tools">
          <div className="search-input-wrapper">
            <Search size={16} className="search-icon-inside" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by name or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-secondary)' }}>Loading catalog...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-secondary)' }}>No products found</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Admin Contact</th>
                <th style={{ width: '120px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(product => {
                const imgUrl = product.imageUrl.startsWith('/') 
                  ? `http://localhost:5000${product.imageUrl}` 
                  : product.imageUrl;
                
                return (
                  <tr key={product.id}>
                    <td>
                      <img 
                        src={imgUrl} 
                        alt={product.name} 
                        style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '0.375rem', border: '1px solid var(--border-color)' }}
                      />
                    </td>
                    <td style={{ fontWeight: 600 }}>{product.name}</td>
                    <td><span className="badge" style={{ backgroundColor: 'var(--bg-tertiary)' }}>{product.category}</span></td>
                    <td style={{ fontWeight: 600 }}>${product.price.toFixed(2)}</td>
                    <td style={{ color: product.stock === 0 ? 'var(--danger)' : 'var(--text-primary)' }}>
                      {product.stock === 0 ? 'Out of Stock' : `${product.stock} units`}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      <div>{product.adminPhone}</div>
                      <div>{product.adminEmail}</div>
                    </td>
                    <td>
                      <div className="btn-group" style={{ justifyContent: 'center' }}>
                        <button className="btn btn-secondary btn-icon" onClick={() => handleEditClick(product)} title="Edit Product">
                          <Edit size={16} />
                        </button>
                        <button className="btn btn-danger btn-icon" onClick={() => handleDelete(product.id)} title="Delete Product">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Edit Modal Overlay */}
      {editingProduct && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Edit Product: {editingProduct.name}</h2>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }} onClick={() => setEditingProduct(null)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className="form-grid">
                <div className="form-group form-grid-full">
                  <label className="form-label">Product Name *</label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    value={editFormData.name}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    name="category"
                    className="form-control"
                    value={editFormData.category}
                    onChange={handleEditChange}
                    required
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Footwear">Footwear</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Home & Living">Home & Living</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Price ($) *</label>
                  <input
                    type="number"
                    name="price"
                    step="0.01"
                    min="0.01"
                    className="form-control"
                    value={editFormData.price}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Stock *</label>
                  <input
                    type="number"
                    name="stock"
                    min="0"
                    className="form-control"
                    value={editFormData.stock}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Admin Phone *</label>
                  <input
                    type="text"
                    name="adminPhone"
                    className="form-control"
                    value={editFormData.adminPhone}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Admin Email *</label>
                  <input
                    type="email"
                    name="adminEmail"
                    className="form-control"
                    value={editFormData.adminEmail}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="form-group form-grid-full">
                  <label className="form-label">Product Description</label>
                  <textarea
                    name="description"
                    className="form-control"
                    value={editFormData.description}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="form-group form-grid-full">
                  <label className="form-label">Product Image (Leave blank to keep current)</label>
                  <div 
                    className="file-upload-wrapper"
                    onClick={() => document.getElementById('edit-image-upload-input').click()}
                    style={{ padding: '1.25rem' }}
                  >
                    <Upload className="file-upload-icon" size={20} style={{ margin: '0 auto 0.25rem' }} />
                    <p className="file-upload-text" style={{ fontSize: '0.8rem' }}>
                      {editImageFile ? `Selected: ${editImageFile.name}` : <>Click to replace image</>}
                    </p>
                    <input
                      type="file"
                      id="edit-image-upload-input"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleEditImageChange}
                    />
                  </div>
                  {editImagePreview && (
                    <div style={{ textAlign: 'center', marginTop: '0.75rem' }}>
                      <img src={editImagePreview} alt="Preview" style={{ maxHeight: '100px', objectFit: 'contain', borderRadius: '0.25rem' }} />
                    </div>
                  )}
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditingProduct(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={editLoading}>
                  {editLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageProducts;
