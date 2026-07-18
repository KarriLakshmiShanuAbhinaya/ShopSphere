import React from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, ChevronLeft } from 'lucide-react';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const apiHost = apiUrl.replace('/api', '');
const buildImageUrl = (url) => {
  if (!url) return '';
  return url.startsWith('/') ? `${apiHost}${url}` : url;
};

const Cart = () => {
  const { cartItems, loading, updateQuantity, removeFromCart, cartSubtotal } = useCart();
  const navigate = useNavigate();

  const handleQtyChange = async (itemId, currentQty, stock, increment) => {
    const newQty = increment ? currentQty + 1 : currentQty - 1;
    if (newQty < 1) return;
    if (newQty > stock) {
      alert(`Cannot exceed available stock of ${stock}`);
      return;
    }
    try {
      await updateQuantity(itemId, newQty);
    } catch (err) {
      alert(err.message || 'Failed to update quantity');
    }
  };

  const handleRemove = async (itemId) => {
    if (!window.confirm('Remove this product from your cart?')) return;
    try {
      await removeFromCart(itemId);
    } catch (err) {
      alert(err.message || 'Failed to remove product');
    }
  };

  if (loading && cartItems.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 0' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading cart items...</p>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 0' }}>
        <ShoppingBag size={56} style={{ color: 'var(--text-muted)', margin: '0 auto 1.5rem' }} />
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Your Cart is Empty</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Add some products to your cart to checkout.</p>
        <Link to="/" className="btn btn-primary">
          <ChevronLeft size={16} /> Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '2rem' }}>Shopping Cart</h1>

      <div className="cart-layout">
        <div className="cart-items-wrapper">
          {cartItems.map(item => {
            const imgUrl = buildImageUrl(item.product.imageUrl);

            return (
              <div key={item.id} className="cart-item-row">
                <img src={imgUrl} alt={item.product.name} className="cart-item-img" />
                
                <div className="cart-item-details">
                  <h3 className="cart-item-title">{item.product.name}</h3>
                  <p className="cart-item-price">${item.product.price.toFixed(2)} each</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Stock: {item.product.stock} available</p>
                </div>

                <div className="cart-item-actions">
                  <div className="qty-selector" style={{ transform: 'scale(0.9)' }}>
                    <button 
                      className="qty-btn" 
                      onClick={() => handleQtyChange(item.id, item.quantity, item.product.stock, false)}
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>
                    <span className="qty-val">{item.quantity}</span>
                    <button 
                      className="qty-btn" 
                      onClick={() => handleQtyChange(item.id, item.quantity, item.product.stock, true)}
                      disabled={item.quantity >= item.product.stock}
                    >
                      +
                    </button>
                  </div>

                  <div className="cart-item-subtotal">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </div>

                  <button 
                    className="btn btn-danger btn-icon" 
                    style={{ padding: '0.5rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}
                    onClick={() => handleRemove(item.id)}
                    title="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="summary-card">
          <h2 className="summary-title">Order Summary</h2>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>${cartSubtotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span style={{ color: 'var(--success)', fontWeight: 600 }}>FREE</span>
          </div>
          <div className="summary-total">
            <span>Grand Total</span>
            <span>${cartSubtotal.toFixed(2)}</span>
          </div>

          <button 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '1.5rem', padding: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
            onClick={() => navigate('/checkout')}
          >
            Checkout <ArrowRight size={18} />
          </button>

          <Link 
            to="/" 
            className="btn btn-secondary" 
            style={{ width: '100%', marginTop: '0.75rem', padding: '0.75rem', justifyContent: 'center' }}
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;
