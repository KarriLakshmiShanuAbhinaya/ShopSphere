import React, { useState, useEffect } from 'react';
import { adminApi } from '../services/api';
import { ShoppingBag, FileText, Clock, CheckCircle2, RefreshCw } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    deliveredOrders: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getDashboard();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Real-time statistics of your e-commerce store</p>
        </div>
        <button className="btn btn-secondary btn-icon" onClick={fetchStats} title="Refresh Stats">
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {error && <div className="alert alert-danger" style={{ marginBottom: '20px' }}>{error}</div>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <RefreshCw size={40} className="animate-spin" style={{ color: 'var(--accent-color)' }} />
          <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading analytical metrics...</p>
        </div>
      ) : (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-info">
              <h3>Total Products</h3>
              <p>{stats.totalProducts}</p>
            </div>
            <div className="stat-icon" style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-color)' }}>
              <ShoppingBag size={24} />
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-info">
              <h3>Total Orders</h3>
              <p>{stats.totalOrders}</p>
            </div>
            <div className="stat-icon" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
              <FileText size={24} />
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-info">
              <h3>Pending Orders</h3>
              <p>{stats.pendingOrders}</p>
            </div>
            <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
              <Clock size={24} />
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-info">
              <h3>Delivered Orders</h3>
              <p>{stats.deliveredOrders}</p>
            </div>
            <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
              <CheckCircle2 size={24} />
            </div>
          </div>
        </div>
      )}

      {/* Decorative summary section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', marginTop: '2rem' }}>
        <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '1rem', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', fontWeight: 600 }}>Welcome to Admin Control Center</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
            Use the sidebar navigation to manage products catalog and process orders. Products added here will immediately appear live on the Customer Storefront. Stock levels are automatically decremented when checkouts are completed.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
