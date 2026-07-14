import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { customerApi } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Truck, ShoppingBag, CreditCard, ChevronLeft } from 'lucide-react';

const Checkout = () => {
  const { cartItems, cartSubtotal, clearCartLocally } = useCart();
  const navigate = useNavigate();

  const [shippingDetails, setShippingDetails] = useState({
    customerName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setShippingDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      setError('Your cart is empty');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await customerApi.checkout(shippingDetails);
      clearCartLocally();
      // Navigate to order success screen passing the order details
      navigate('/order-success', { 
        state: { 
          orderId: data.orderId,
          order: data.order,
          items: data.items
        } 
      });
    } catch (err) {
      setError(err.message || 'Failed to place order. Please check stock levels.');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 0' }}>
        <ShoppingBag size={56} style={{ color: 'var(--text-muted)', margin: '0 auto 1.5rem' }} />
        <h2>Your Cart is Empty</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>You cannot checkout with an empty cart.</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div>
      <button 
        className="btn btn-secondary" 
        style={{ marginBottom: '2rem', padding: '0.5rem 1rem' }}
        onClick={() => navigate('/cart')}
      >
        <ChevronLeft size={16} /> Back to Cart
      </button>

      <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '2rem' }}>Checkout</h1>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="checkout-layout">
        <form onSubmit={handleSubmit} className="form-card" style={{ maxWidth: '100%' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Truck size={20} /> Shipping & Delivery Information
          </h2>

          <div className="form-grid">
            <div className="form-group form-grid-full">
              <label className="form-label" htmlFor="customerName">Full Name *</label>
              <input
                type="text"
                id="customerName"
                name="customerName"
                className="form-control"
                placeholder="Receiver name"
                value={shippingDetails.customerName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="phone">Phone Number *</label>
              <input
                type="text"
                id="phone"
                name="phone"
                className="form-control"
                placeholder="Receiver phone number"
                value={shippingDetails.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pincode">Pincode *</label>
              <input
                type="text"
                id="pincode"
                name="pincode"
                className="form-control"
                placeholder="6-digit PIN code"
                value={shippingDetails.pincode}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group form-grid-full">
              <label className="form-label" htmlFor="address">Street Address *</label>
              <input
                type="text"
                id="address"
                name="address"
                className="form-control"
                placeholder="Flat / House no. / Street / Area"
                value={shippingDetails.address}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="city">City / Town *</label>
              <input
                type="text"
                id="city"
                name="city"
                className="form-control"
                placeholder="City"
                value={shippingDetails.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="state">State *</label>
              <input
                type="text"
                id="state"
                name="state"
                className="form-control"
                placeholder="State"
                value={shippingDetails.state}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, margin: '2rem 0 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <CreditCard size={20} /> Payment Option
          </h2>

          <div style={{ padding: '1rem', border: '1.5px solid var(--primary-color)', borderRadius: '0.75rem', backgroundColor: 'rgba(13, 148, 136, 0.03)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <input 
              type="radio" 
              id="cod" 
              name="payment" 
              defaultChecked 
              style={{ accentColor: 'var(--primary-color)', width: '1.1rem', height: '1.1rem' }} 
            />
            <label htmlFor="cod" style={{ fontWeight: 600, cursor: 'pointer' }}>
              Cash On Delivery (COD)
              <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 400, marginTop: '0.15rem' }}>
                Pay in cash when your order gets delivered to your doorstep.
              </span>
            </label>
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ padding: '1rem 2.5rem', fontSize: '1.05rem' }}
              disabled={loading}
            >
              {loading ? 'Processing Order...' : 'Place Order'}
            </button>
          </div>
        </form>

        <div className="summary-card">
          <h2 className="summary-title">Summary</h2>
          <div style={{ maxHeight: '250px', overflowY: 'auto', marginBottom: '1.5rem' }}>
            {cartItems.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                <span style={{ maxWidth: '70%', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                  {item.product.name} <strong style={{ color: 'var(--text-primary)' }}>x{item.quantity}</strong>
                </span>
                <span>${(item.product.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="summary-row" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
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
        </div>
      </div>
    </div>
  );
};

export default Checkout;
