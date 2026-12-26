import { useState } from 'react';
import { ShieldCheck, User, Lock } from 'lucide-react';
import { api } from '../api';

export default function AuthView({ onLogin, notify }) {
  const [portal, setPortal] = useState('USER'); // 'USER' | 'ADMIN'
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    phone: '',
  });

  const handlePortalSwitch = (nextPortal) => {
    setPortal(nextPortal);
    setIsRegister(false);
    setForm({ name: '', email: '', password: '', address: '', phone: '' });
  };

  const fillDemo = () => {
    if (portal === 'ADMIN') {
      setForm((prev) => ({
        ...prev,
        email: 'admin@ecommerce.com',
        password: 'admin123',
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        email: 'user@ecommerce.com',
        password: 'user123',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (portal === 'USER' && isRegister) {
        const created = await api.register({
          name: form.name,
          email: form.email,
          password: form.password,
          address: form.address,
          phone: form.phone,
          role: 'USER',
        });
        notify('Account created! Signing you in...', 'success');
        onLogin({
          id: created.id,
          name: created.name,
          email: created.email,
          role: created.role || 'USER',
          address: created.address,
          phone: created.phone,
        });
      } else {
        const user = await api.login({
          email: form.email,
          password: form.password,
        });
        if (portal === 'ADMIN' && user.role !== 'ADMIN') {
          throw new Error('Access denied: This account does not have Admin privileges.');
        }
        if (portal === 'USER' && user.role === 'ADMIN') {
          throw new Error('Admin accounts must sign in through the Admin Login tab.');
        }
        notify(`Welcome back, ${user.name}!`, 'success');
        onLogin(user);
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-container">
        <section className="auth-card">
          <div className="portal-switcher" role="tablist" aria-label="Login Portal Type">
            <button
              id="tab-user-portal"
              type="button"
              className={`portal-tab ${portal === 'USER' ? 'active-user' : ''}`}
              onClick={() => handlePortalSwitch('USER')}
            >
              <User size={17} />
              User Login
            </button>
            <button
              id="tab-admin-portal"
              type="button"
              className={`portal-tab ${portal === 'ADMIN' ? 'active-admin' : ''}`}
              onClick={() => handlePortalSwitch('ADMIN')}
            >
              <ShieldCheck size={17} />
              Admin Login
            </button>
          </div>

          {portal === 'USER' ? (
            <div className="mode-links">
              <button
                id="mode-signin"
                type="button"
                className={`mode-link ${!isRegister ? 'active' : ''}`}
                onClick={() => setIsRegister(false)}
              >
                Sign In
              </button>
              <button
                id="mode-register"
                type="button"
                className={`mode-link ${isRegister ? 'active' : ''}`}
                onClick={() => setIsRegister(true)}
              >
                Create Account
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-admin)' }}>
              <Lock size={16} />
              <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>Administrator Authentication</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            {portal === 'USER' && isRegister && (
              <div className="form-group">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  id="auth-name"
                  className="input"
                  type="text"
                  required
                  placeholder="Alex Mercer"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                className="input"
                type="email"
                required
                placeholder={portal === 'ADMIN' ? 'admin@ecommerce.com' : 'user@ecommerce.com'}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                className="input"
                type="password"
                required
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            {portal === 'USER' && isRegister && (
              <>
                <div className="form-group">
                  <label htmlFor="auth-address">Shipping Address</label>
                  <input
                    id="auth-address"
                    className="input"
                    type="text"
                    placeholder="123 Main Street"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="auth-phone">Phone Number</label>
                  <input
                    id="auth-phone"
                    className="input"
                    type="text"
                    placeholder="9876543210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </>
            )}

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={loading}
              className={`btn ${portal === 'ADMIN' ? 'btn-admin' : 'btn-primary'}`}
              style={{ marginTop: '0.35rem', padding: '0.8rem' }}
            >
              {loading
                ? 'Authenticating...'
                : portal === 'ADMIN'
                ? 'Sign In as Admin'
                : isRegister
                ? 'Create Customer Account'
                : 'Sign In to Store'}
            </button>
          </form>

          {!isRegister && (
            <div className="demo-box">
              <span>
                Demo {portal === 'ADMIN' ? 'Admin' : 'Customer'}:{' '}
                <strong>{portal === 'ADMIN' ? 'admin@ecommerce.com' : 'user@ecommerce.com'}</strong>
              </span>
              <button
                id="fill-demo-btn"
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={fillDemo}
              >
                Auto-fill
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
