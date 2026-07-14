import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AddProduct from './pages/AddProduct';
import ManageProducts from './pages/ManageProducts';
import Orders from './pages/Orders';
import { LayoutDashboard, PlusCircle, Settings, ShoppingCart, LogOut, ShieldAlert } from 'lucide-react';

const ProtectedLayout = ({ children }) => {
  const { isAuthenticated, logout, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', width: '100vw', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0a0e17' }}>
        <p style={{ color: '#9ca3af' }}>Loading session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <ShieldAlert size={24} style={{ color: '#6366f1' }} />
          <span>Admin<span>Portal</span></span>
        </div>
        <nav className="sidebar-nav">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </Link>
          <Link to="/add-product" className={`nav-link ${location.pathname === '/add-product' ? 'active' : ''}`}>
            <PlusCircle size={18} />
            <span>Add Product</span>
          </Link>
          <Link to="/products" className={`nav-link ${location.pathname === '/products' ? 'active' : ''}`}>
            <Settings size={18} />
            <span>Manage Products</span>
          </Link>
          <Link to="/orders" className={`nav-link ${location.pathname === '/orders' ? 'active' : ''}`}>
            <ShoppingCart size={18} />
            <span>Orders</span>
          </Link>
          <button className="logout-btn" onClick={logout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </nav>
      </aside>
      
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

const AuthRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null;

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppContent() {
  return (
    <Routes>
      <Route 
        path="/login" 
        element={
          <AuthRoute>
            <Login />
          </AuthRoute>
        } 
      />
      <Route 
        path="/" 
        element={
          <ProtectedLayout>
            <Dashboard />
          </ProtectedLayout>
        } 
      />
      <Route 
        path="/add-product" 
        element={
          <ProtectedLayout>
            <AddProduct />
          </ProtectedLayout>
        } 
      />
      <Route 
        path="/products" 
        element={
          <ProtectedLayout>
            <ManageProducts />
          </ProtectedLayout>
        } 
      />
      <Route 
        path="/orders" 
        element={
          <ProtectedLayout>
            <Orders />
          </ProtectedLayout>
        } 
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
