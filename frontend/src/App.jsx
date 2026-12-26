import { useState } from 'react';
import { ShoppingBag, LogOut, ShieldCheck, User, CheckCircle, AlertCircle } from 'lucide-react';
import AuthView from './components/AuthView';
import CustomerDashboard from './components/CustomerDashboard';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('novacart_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [toast, setToast] = useState(null);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleLogin = (loggedInUser) => {
    localStorage.setItem('novacart_user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('novacart_user');
    setUser(null);
    notify('Signed out.', 'success');
  };

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="brand">
          <div className="brand-icon">
            <ShoppingBag size={20} />
          </div>
          <div>
            <div className="brand-title">NovaCart</div>
            <div className="brand-sub">Spring Cloud Microservices</div>
          </div>
        </div>

        {user && (
          <div className="nav-actions">
            <span className={`role-pill ${user.role === 'ADMIN' ? 'admin' : 'user'}`}>
              {user.role === 'ADMIN' ? <ShieldCheck size={14} /> : <User size={14} />}
              {user.role === 'ADMIN' ? 'Admin' : 'Customer'}: {user.name}
            </span>
            <button id="logout-btn" type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
              <LogOut size={15} />
              Sign Out
            </button>
          </div>
        )}
      </header>

      {!user ? (
        <AuthView onLogin={handleLogin} notify={notify} />
      ) : user.role === 'ADMIN' ? (
        <AdminDashboard notify={notify} />
      ) : (
        <CustomerDashboard user={user} notify={notify} />
      )}

      {toast && (
        <div className={`toast ${toast.type}`} role="status">
          {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
