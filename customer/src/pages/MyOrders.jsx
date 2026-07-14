import React, { useState, useEffect } from 'react';
import { customerApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Package, Clock, MapPin, RefreshCw, ShoppingBag, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await customerApi.getOrders();
      setOrders(data);
    } catch (err) {
      setError(err.message || 'Failed to retrieve orders history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchOrders();
  }, [isAuthenticated]);

  const getStatusBadgeClass = (status) => {
    return `badge badge-${status.toLowerCase()}`;
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 0' }}>
        <RefreshCw className="animate-spin" size={40} style={{ color: 'var(--primary-color)', margin: '0 auto 1rem' }} />
        <p style={{ color: 'var(--text-secondary)' }}>Loading your purchase history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" style={{ margin: '2rem auto', maxWidth: '600px' }}>
        {error}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 0' }}>
        <ShoppingBag size={56} style={{ color: 'var(--text-muted)', margin: '0 auto 1.5rem' }} />
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>No Orders Found</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>You haven't placed any orders yet.</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Shop Now
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Package size={28} /> My Orders
      </h1>

      <div className="orders-list">
        {orders.map(order => {
          const dateStr = new Date(order.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });

          return (
            <div key={order.id} className="order-card">
              <div className="order-card-header">
                <div>
                  <span className="order-card-id">Order #{order.id}</span>
                  <span className="order-card-date" style={{ marginLeft: '1rem' }}><Clock size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '3px' }} /> {dateStr}</span>
                </div>
                <span className={getStatusBadgeClass(order.status)}>
                  {order.status}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', gap: '1.5rem', marginTop: '1rem' }}>
                <div>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Items Purchased</h4>
                  {order.orderItems.map(item => (
                    <div key={item.id} className="order-card-prod-row">
                      <span>{item.product.name} <strong>x{item.quantity}</strong></span>
                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', marginTop: '0.75rem', paddingTop: '0.5rem', fontWeight: 700 }}>
                    <span>Total Cost</span>
                    <span style={{ color: 'var(--primary-color)' }}>${order.total.toFixed(2)}</span>
                  </div>
                </div>

                <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '1.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}><MapPin size={12} style={{ display: 'inline', marginRight: '3px' }} /> Shipping Destination</h4>
                  <p style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{order.customerName}</p>
                  <p>Phone: {order.phone}</p>
                  <p>{order.address}</p>
                  <p>{order.city}, {order.state} - {order.pincode}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MyOrders;
