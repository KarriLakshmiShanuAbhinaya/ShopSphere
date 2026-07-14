import React, { useState, useEffect } from 'react';
import { adminApi } from '../services/api';
import { ChevronDown, ChevronUp, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [expandedOrders, setExpandedOrders] = useState({});

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getOrders();
      setOrders(data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const toggleExpand = (id) => {
    setExpandedOrders(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleStatusChange = async (id, newStatus) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const updated = await adminApi.updateOrderStatus(id, newStatus);
      setSuccessMsg(`Order #${id} status updated to ${newStatus}`);
      setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update order status');
    }
  };

  const getStatusBadgeClass = (status) => {
    return `badge badge-${status.toLowerCase()}`;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Orders</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Track orders, view details, and manage delivery workflows</p>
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
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-secondary)' }}>Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-secondary)' }}>No orders placed yet</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}></th>
                <th>Order ID</th>
                <th>Customer Name</th>
                <th>Phone</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Change Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => {
                const isExpanded = !!expandedOrders[order.id];
                const dateStr = new Date(order.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                });

                return (
                  <React.Fragment key={order.id}>
                    <tr>
                      <td>
                        <button 
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                          onClick={() => toggleExpand(order.id)}
                        >
                          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                      </td>
                      <td style={{ fontWeight: 600 }}>#{order.id}</td>
                      <td>{order.customerName}</td>
                      <td>{order.phone}</td>
                      <td>{dateStr}</td>
                      <td style={{ fontWeight: 700, color: 'var(--accent-color)' }}>${order.total.toFixed(2)}</td>
                      <td>
                        <span className={getStatusBadgeClass(order.status)}>
                          {order.status}
                        </span>
                      </td>
                      <td>
                        <select
                          className="status-select"
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Accepted">Accepted</option>
                          <option value="Packed">Packed</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td colSpan="8" style={{ backgroundColor: 'rgba(27, 37, 54, 0.3)', padding: '1.5rem' }}>
                          <div className="order-details-grid">
                            <div className="order-items-list">
                              <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Ordered Products
                              </h4>
                              {order.orderItems.map(item => (
                                <div key={item.id} className="order-item-prod">
                                  <div>
                                    <span style={{ fontWeight: 600 }}>{item.product.name}</span>
                                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginLeft: '0.5rem' }}>
                                      (Qty: {item.quantity})
                                    </span>
                                  </div>
                                  <div style={{ fontWeight: 500 }}>
                                    ${(item.price * item.quantity).toFixed(2)}
                                  </div>
                                </div>
                              ))}
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)', fontWeight: 700 }}>
                                <span>Grand Total</span>
                                <span style={{ color: 'var(--accent-color)' }}>${order.total.toFixed(2)}</span>
                              </div>
                            </div>

                            <div className="order-metadata">
                              <h4 style={{ fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Delivery Details
                              </h4>
                              <p><strong>Recipient:</strong> {order.customerName}</p>
                              <p><strong>Phone:</strong> {order.phone}</p>
                              <p><strong>Address:</strong> {order.address}</p>
                              <p><strong>City:</strong> {order.city}</p>
                              <p><strong>State / Pincode:</strong> {order.state} - {order.pincode}</p>
                              <p style={{ marginTop: '1rem', fontSize: '0.75rem' }}>
                                <strong>User Registered Phone:</strong> {order.user.phone} ({order.user.name})
                              </p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Orders;
