import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { customerApi } from '../services/api';
import { useCart } from '../context/CartContext';
import { ChevronLeft, ShoppingCart, RefreshCw, CheckCircle, AlertOctagon } from 'lucide-react';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const apiHost = apiUrl.replace('/api', '');
const buildImageUrl = (url) => {
  if (!url) return '';
  return url.startsWith('/') ? `${apiHost}${url}` : url;
};

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  const fetchProductDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await customerApi.getProductDetails(id);
      setProduct(data);
    } catch (err) {
      setError(err.message || 'Product details not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  const incrementQty = () => {
    if (product && quantity < product.stock) {
      setQuantity(prev => prev + 1);
    }
  };

  const decrementQty = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;
    setAdding(true);
    try {
      await addToCart(product.id, quantity);
      alert('Product successfully added to your cart!');
      navigate('/cart');
    } catch (err) {
      alert(err.message || 'Failed to add item to cart');
      if (err.message.includes('login')) navigate('/login');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 0' }}>
        <RefreshCw className="animate-spin" size={40} style={{ color: 'var(--primary-color)', margin: '0 auto 1rem' }} />
        <p style={{ color: 'var(--text-secondary)' }}>Retrieving product specifics...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 0' }}>
        <AlertOctagon size={48} style={{ color: 'var(--danger)', margin: '0 auto 1rem' }} />
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error || 'Product not found'}</p>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          <ChevronLeft size={16} /> Back to Store
        </button>
      </div>
    );
  }

  const imgUrl = buildImageUrl(product.imageUrl);

  const totalPrice = product.price * quantity;

  return (
    <div>
      <button 
        className="btn btn-secondary" 
        style={{ marginBottom: '2rem', padding: '0.5rem 1rem' }}
        onClick={() => navigate('/')}
      >
        <ChevronLeft size={16} /> Continue Shopping
      </button>

      <div className="product-detail-layout">
        <div className="product-detail-img-box">
          <img src={imgUrl} alt={product.name} className="product-detail-img" />
        </div>

        <div className="product-detail-info">
          <span className="product-detail-cat">{product.category}</span>
          <h1 className="product-detail-title">{product.name}</h1>
          
          <div className="product-detail-price-row">
            <span className="product-detail-price">${product.price.toFixed(2)}</span>
            <span 
              className="product-detail-stock-badge"
              style={{
                backgroundColor: product.stock === 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                color: product.stock === 0 ? 'var(--danger)' : 'var(--success)'
              }}
            >
              {product.stock === 0 ? 'Out of Stock' : `${product.stock} units available`}
            </span>
          </div>

          <p className="product-detail-desc">{product.description}</p>

          {product.stock > 0 && (
            <div className="product-detail-action-card">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>SELECT QUANTITY</span>
                <div className="qty-selector">
                  <button className="qty-btn" onClick={decrementQty} disabled={quantity <= 1}>-</button>
                  <span className="qty-val">{quantity}</span>
                  <button className="qty-btn" onClick={incrementQty} disabled={quantity >= product.stock}>+</button>
                </div>
              </div>

              <div className="total-price-display">
                Total Price: <span>${totalPrice.toFixed(2)}</span>
              </div>

              <button 
                className="btn btn-primary" 
                style={{ padding: '1rem', width: '100%', maxWidth: '300px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                onClick={handleAddToCart}
                disabled={adding}
              >
                <ShoppingCart size={20} />
                {adding ? 'Adding to Cart...' : 'Add To Cart'}
              </button>
            </div>
          )}

          {/* Contact Admin info */}
          <div style={{ marginTop: '2.5rem', padding: '1rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: '0.75rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Listing Administrator details:</p>
            <p>Phone: {product.adminPhone}</p>
            <p>Email: {product.adminEmail}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
