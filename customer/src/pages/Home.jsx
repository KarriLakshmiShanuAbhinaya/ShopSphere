import React, { useState, useEffect } from 'react';
import { customerApi } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Search, Eye, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const apiHost = apiUrl.replace('/api', '');
const buildImageUrl = (url) => {
  if (!url) return '';
  return url.startsWith('/') ? `${apiHost}${url}` : url;
};

const Home = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const categories = ['All', 'Electronics', 'Footwear', 'Accessories', 'Clothing', 'Home & Living'];

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      // If 'All' is selected, send empty string to API to fetch all categories
      const categoryQuery = selectedCategory === 'All' ? '' : selectedCategory;
      const data = await customerApi.getProducts(search, categoryQuery);
      setProducts(data);
    } catch (err) {
      setError(err.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce product fetches slightly for searches
    const delayDebounce = setTimeout(() => {
      fetchProducts();
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [search, selectedCategory]);

  const handleCardClick = (id) => {
    navigate(`/product/${id}`);
  };

  const handleQuickAdd = async (e, productId) => {
    e.stopPropagation();
    try {
      await addToCart(productId, 1);
      alert('Product added to cart!');
    } catch (err) {
      alert(err.message || 'Please login to add products.');
      if (err.message.includes('login')) navigate('/login');
    }
  };

  return (
    <div>
      {/* Search and Filters */}
      <div className="storefront-header">
        <div style={{ textAlign: 'center', margin: '1rem 0' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--primary-color), var(--primary-hover))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem' }}>
            Discover Premium Products
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Handpicked top-tier catalog for your daily lifestyle needs</p>
        </div>

        <div className="search-filter-row">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search products by name, description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="categories-bar">
            {categories.map(cat => (
              <button
                key={cat}
                className={`category-tab ${selectedCategory === cat || (cat === 'All' && !selectedCategory) ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Catalog Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '5rem 0' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Loading catalog items...</p>
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '5rem 0' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>No products found matching your filter</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map(product => {
            const imgUrl = buildImageUrl(product.imageUrl);

            return (
              <div 
                key={product.id} 
                className="product-card"
                onClick={() => handleCardClick(product.id)}
                style={{ cursor: 'pointer' }}
              >
                <div className="product-card-img-wrapper">
                  <img src={imgUrl} alt={product.name} className="product-card-img" />
                  <span className="product-card-badge">{product.category}</span>
                </div>
                
                <div className="product-card-content">
                  <h3 className="product-card-title">{product.name}</h3>
                  <p className="product-card-desc">{product.description}</p>
                  
                  <div className="product-card-footer">
                    <span className="product-card-price">${product.price.toFixed(2)}</span>
                    <span 
                      className="product-card-stock"
                      style={{ color: product.stock === 0 ? 'var(--danger)' : 'var(--success)' }}
                    >
                      {product.stock === 0 ? 'Out of Stock' : `${product.stock} left`}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem' }}>
                    <button 
                      className="btn btn-secondary" 
                      style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem' }}
                      onClick={() => handleCardClick(product.id)}
                    >
                      <Eye size={14} /> Details
                    </button>
                    <button 
                      className="btn btn-primary" 
                      style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem' }}
                      onClick={(e) => handleQuickAdd(e, product.id)}
                      disabled={product.stock === 0}
                    >
                      <ShoppingCart size={14} /> + Cart
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Home;
