import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { CheckCircle, Calendar, MapPin, ListTodo } from 'lucide-react';

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Retrieve order details from state redirect
  const orderDetails = location.state || null;

  if (!orderDetails) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 0' }}>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>No order session found.</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Go to Storefront
        </button>
      </div>
    );
  }

  const { orderId, order, items } = orderDetails;
  const dateStr = new Date(order.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div style={{ maxWidth: '650px', margin: '2rem auto', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '1.5rem', padding: '2.5rem', boxShadow: 'var(--shadow-lg)' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'inline-flex', padding: '15px', backgroundColor: 'rgba(16,185,129,0.1)', borderRadius: '50%', color: 'var(--success)', marginBottom: '15px' }}>
          <CheckCircle size={48} />
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>Order Confirmed!</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Thank you for shopping with us. Your order has been registered.</p>
      </div>

      <div style={{ borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '1.25rem 0', margin: '1.5rem 0', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>ORDER ID</span>
          <strong style={{ fontSize: '1.1rem', color: 'var(--primary-color)' }}>#{orderId}</strong>
        </div>
        <div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>ORDER DATE</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 500 }}><Calendar size={14} /> {dateStr}</span>
        </div>
        <div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>STATUS</span>
          <span className="badge badge-pending">Pending</span>
        </div>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ListTodo size={16} /> Order Details
        </h3>
        <div style={{ backgroundColor: 'var(--bg-primary)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid var(--border-color)' }}>
          {items.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              <span>{item.product.name} <strong style={{ color: 'var(--text-secondary)' }}>x{item.quantity}</strong></span>
              <span style={{ fontWeight: 600 }}>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '0.75rem', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
            <span>Total Paid (COD)</span>
            <span style={{ color: 'var(--primary-color)' }}>${order.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '2.5rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MapPin size={16} /> Delivery Address
        </h3>
        <div style={{ backgroundColor: 'var(--bg-primary)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid var(--border-color)', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          <p style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{order.customerName}</p>
          <p>Phone: {order.phone}</p>
          <p>{order.address}</p>
          <p>{order.city}, {order.state} - {order.pincode}</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <Link to="/" className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
          Back to Store
        </Link>
        <Link to="/orders" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
          View My Orders
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
