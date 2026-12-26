import { useEffect, useState } from 'react';
import {
  Package,
  ShoppingBag,
  Users,
  CreditCard,
  IndianRupee,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
} from 'lucide-react';
import { api } from '../api';

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminDashboard({ notify }) {
  const [tab, setTab] = useState('PRODUCTS'); // 'PRODUCTS' | 'ORDERS' | 'PAYMENTS' | 'USERS'
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    quantity: '',
    imageUrl: '',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [prodList, orderList, paymentList, userList] = await Promise.all([
        api.getProducts(),
        api.getOrders(),
        api.getPayments(),
        api.getUsers(),
      ]);
      setProducts(prodList);
      setOrders(orderList);
      setPayments(paymentList);
      setUsers(userList);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setProductForm({ name: '', description: '', price: '', quantity: '', imageUrl: '' });
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      quantity: String(product.quantity),
      imageUrl: product.imageUrl || '',
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      name: productForm.name,
      description: productForm.description,
      price: Number(productForm.price),
      quantity: Number(productForm.quantity),
      imageUrl: productForm.imageUrl,
    };
    try {
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
        notify('Product updated successfully!', 'success');
      } else {
        await api.addProduct(payload);
        notify('Product added successfully!', 'success');
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await api.deleteProduct(id);
      notify('Product deleted.', 'success');
      await loadAll();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await api.updateOrderStatus(orderId, status);
      notify(`Order #${orderId} updated to ${status}`, 'success');
      await loadAll();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const totalRevenue = orders
    .filter((o) => o.status !== 'CANCELLED' && o.status !== 'PAYMENT_FAILED')
    .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

  return (
    <main className="main-content">
      <div className="page-header">
        <div>
          <h1>Admin Command Center</h1>
          <p>Manage product catalog, fulfill customer orders, and monitor registered users.</p>
        </div>
        <div className="tab-bar">
          <button
            id="admin-tab-products"
            type="button"
            className={`tab-btn ${tab === 'PRODUCTS' ? 'active' : ''}`}
            onClick={() => setTab('PRODUCTS')}
          >
            <Package size={16} />
            Products
          </button>
          <button
            id="admin-tab-orders"
            type="button"
            className={`tab-btn ${tab === 'ORDERS' ? 'active' : ''}`}
            onClick={() => setTab('ORDERS')}
          >
            <ShoppingBag size={16} />
            Orders
          </button>
          <button
            id="admin-tab-payments"
            type="button"
            className={`tab-btn ${tab === 'PAYMENTS' ? 'active' : ''}`}
            onClick={() => setTab('PAYMENTS')}
          >
            <CreditCard size={16} />
            Payments ({payments.length})
          </button>
          <button
            id="admin-tab-users"
            type="button"
            className={`tab-btn ${tab === 'USERS' ? 'active' : ''}`}
            onClick={() => setTab('USERS')}
          >
            <Users size={16} />
            Users
          </button>
          <button
            id="admin-refresh-btn"
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={loadAll}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      <section className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Total Products</div>
            <div className="kpi-value">{products.length}</div>
          </div>
          <div className="kpi-icon">
            <Package size={22} />
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Total Orders</div>
            <div className="kpi-value">{orders.length}</div>
          </div>
          <div className="kpi-icon" style={{ color: 'var(--accent-secondary)', background: 'hsla(188,86%,52%,0.14)' }}>
            <ShoppingBag size={22} />
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Gross Revenue</div>
            <div className="kpi-value">₹{totalRevenue.toLocaleString()}</div>
          </div>
          <div className="kpi-icon" style={{ color: 'var(--accent-success)', background: 'hsla(154,72%,46%,0.14)' }}>
            <IndianRupee size={22} />
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Registered Users</div>
            <div className="kpi-value">{users.length}</div>
          </div>
          <div className="kpi-icon" style={{ color: 'var(--accent-admin)', background: 'hsla(34,94%,58%,0.14)' }}>
            <Users size={22} />
          </div>
        </div>
      </section>

      {tab === 'PRODUCTS' && (
        <>
          <div className="toolbar">
            <h2 style={{ fontSize: '1.2rem' }}>Product Inventory</h2>
            <button id="admin-add-product-btn" type="button" className="btn btn-admin" onClick={openAddModal}>
              <Plus size={17} />
              Add Product
            </button>
          </div>

          <div className="glass-panel">
            {loading ? (
              <div className="empty-state">Loading inventory...</div>
            ) : products.length === 0 ? (
              <div className="empty-state">No products yet. Click &quot;Add Product&quot; to create one.</div>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Image</th>
                      <th>Name</th>
                      <th>Description</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td>#{p.id}</td>
                        <td>
                          {p.imageUrl ? (
                            <img src={p.imageUrl} alt={p.name} className="product-thumb" />
                          ) : (
                            <Package size={20} color="var(--text-muted)" />
                          )}
                        </td>
                        <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{p.name}</td>
                        <td>{p.description || '—'}</td>
                        <td>₹{p.price.toLocaleString()}</td>
                        <td>
                          <span className={`stock-badge ${p.quantity > 0 ? 'stock-in' : 'stock-out'}`}>
                            {p.quantity}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                              id={`edit-product-${p.id}`}
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => openEditModal(p)}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              id={`delete-product-${p.id}`}
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeleteProduct(p.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'ORDERS' && (
        <div className="glass-panel">
          {orders.length === 0 ? (
            <div className="empty-state">No orders placed yet.</div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>User ID</th>
                    <th>Product ID</th>
                    <th>Qty</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>User #{order.userId}</td>
                      <td>Product #{order.productId}</td>
                      <td>{order.quantity}</td>
                      <td>₹{order.totalPrice.toLocaleString()}</td>
                      <td>
                        <span className={`status-badge status-${order.status}`}>{order.status}</span>
                      </td>
                      <td>
                        <select
                          id={`status-select-${order.id}`}
                          className="input"
                          style={{ padding: '0.38rem 0.6rem', width: 'auto' }}
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'USERS' && (
        <div className="glass-panel">
          {users.length === 0 ? (
            <div className="empty-state">No registered users found.</div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Phone</th>
                    <th>Address</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>#{u.id}</td>
                      <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`role-pill ${u.role === 'ADMIN' ? 'admin' : 'user'}`}>
                          {u.role || 'USER'}
                        </span>
                      </td>
                      <td>{u.phone || '—'}</td>
                      <td>{u.address || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'PAYMENTS' && (
        <div className="glass-panel">
          {payments.length === 0 ? (
            <div className="empty-state">No simulated payment transactions recorded yet.</div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Order ID</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Transaction ID</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((pay) => (
                    <tr key={pay.id}>
                      <td>#{pay.id}</td>
                      <td>Order #{pay.orderId}</td>
                      <td>₹{pay.amount.toLocaleString()}</td>
                      <td>{pay.paymentMethod}</td>
                      <td>
                        <span className={`status-badge status-${pay.paymentStatus}`}>
                          {pay.paymentStatus}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{pay.transactionId}</td>
                      <td>{pay.paymentDate ? new Date(pay.paymentDate).toLocaleString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div className="form-group">
                <label htmlFor="prod-name">Product Name</label>
                <input
                  id="prod-name"
                  className="input"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label htmlFor="prod-desc">Description</label>
                <input
                  id="prod-desc"
                  className="input"
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label htmlFor="prod-image">Image URL</label>
                <input
                  id="prod-image"
                  className="input"
                  placeholder="/images/laptop.png or https://..."
                  value={productForm.imageUrl}
                  onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label htmlFor="prod-price">Price (₹)</label>
                  <input
                    id="prod-price"
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="input"
                    required
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="prod-qty">Quantity</label>
                  <input
                    id="prod-qty"
                    type="number"
                    min="0"
                    className="input"
                    required
                    value={productForm.quantity}
                    onChange={(e) => setProductForm({ ...productForm, quantity: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button id="save-product-btn" type="submit" className="btn btn-admin">
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
