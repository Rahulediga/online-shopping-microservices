import { useEffect, useState } from 'react';
import { Package, ShoppingCart, CreditCard, Search, RefreshCw, CheckCircle2 } from 'lucide-react';
import { api } from '../api';

export default function CustomerDashboard({ user, notify }) {
  const [tab, setTab] = useState('CATALOG'); // 'CATALOG' | 'ORDERS' | 'PAYMENTS'
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState('');
  const [quantities, setQuantities] = useState({});
  const [loading, setLoading] = useState(true);
  const [orderingId, setOrderingId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodList, orderList, paymentList] = await Promise.all([
        api.getProducts(),
        api.getOrders(),
        api.getPayments(),
      ]);
      const userOrders = orderList.filter((o) => o.userId === user.id);
      const userOrderIds = new Set(userOrders.map((o) => o.id));
      setProducts(prodList);
      setOrders(userOrders);
      setPayments(paymentList.filter((pay) => userOrderIds.has(pay.orderId)));
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user.id]);

  const handleOrder = async (product) => {
    const qty = Number(quantities[product.id] || 1);
    if (qty <= 0) {
      notify('Quantity must be at least 1', 'error');
      return;
    }
    setOrderingId(product.id);
    try {
      const created = await api.placeOrder({
        userId: user.id,
        productId: product.id,
        quantity: qty,
      });
      notify(`Order #${created.id} placed (${created.status})!`, 'success');
      await loadData();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setOrderingId(null);
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="main-content">
      <div className="page-header">
        <div>
          <h1>Welcome, {user.name}</h1>
          <p>Browse live inventory and place instant orders with simulated checkout.</p>
        </div>
        <div className="tab-bar">
          <button
            id="customer-tab-catalog"
            type="button"
            className={`tab-btn ${tab === 'CATALOG' ? 'active' : ''}`}
            onClick={() => setTab('CATALOG')}
          >
            <Package size={16} />
            Storefront ({products.length})
          </button>
          <button
            id="customer-tab-orders"
            type="button"
            className={`tab-btn ${tab === 'ORDERS' ? 'active' : ''}`}
            onClick={() => setTab('ORDERS')}
          >
            <ShoppingCart size={16} />
            My Orders ({orders.length})
          </button>
          <button
            id="customer-tab-payments"
            type="button"
            className={`tab-btn ${tab === 'PAYMENTS' ? 'active' : ''}`}
            onClick={() => setTab('PAYMENTS')}
          >
            <CreditCard size={16} />
            My Payments ({payments.length})
          </button>
          <button
            id="customer-refresh-btn"
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={loadData}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {tab === 'CATALOG' && (
        <>
          <div className="toolbar">
            <div className="search-box">
              <Search size={17} />
              <input
                id="product-search-input"
                className="input"
                type="text"
                placeholder="Search products by name or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="glass-panel empty-state">Loading products...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="glass-panel empty-state">
              No products found. Ask an Admin to add products or adjust your search.
            </div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => {
                const inStock = product.quantity > 0;
                return (
                  <article key={product.id} className="product-card">
                    <div>
                      <div className="product-image-wrap" style={{ marginBottom: '1rem' }}>
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="product-image"
                          />
                        ) : (
                          <Package size={40} color="var(--text-muted)" />
                        )}
                      </div>
                      <div className="product-header">
                        <h3 className="product-title">{product.name}</h3>
                        <span className={`stock-badge ${inStock ? 'stock-in' : 'stock-out'}`}>
                          {inStock ? `${product.quantity} in stock` : 'Out of stock'}
                        </span>
                      </div>
                      <p className="product-desc">
                        {product.description || 'No description provided.'}
                      </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                      <div className="product-price">₹{product.price.toLocaleString()}</div>
                      <div className="order-controls">
                        <input
                          id={`qty-input-${product.id}`}
                          type="number"
                          min="1"
                          max={Math.max(product.quantity, 1)}
                          className="input qty-input"
                          value={quantities[product.id] ?? 1}
                          disabled={!inStock}
                          onChange={(e) =>
                            setQuantities({ ...quantities, [product.id]: e.target.value })
                          }
                        />
                        <button
                          id={`buy-btn-${product.id}`}
                          type="button"
                          className="btn btn-primary"
                          style={{ flex: 1 }}
                          disabled={!inStock || orderingId === product.id}
                          onClick={() => handleOrder(product)}
                        >
                          <CheckCircle2 size={16} />
                          {orderingId === product.id ? 'Processing...' : 'Place Order'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === 'ORDERS' && (
        <div className="glass-panel">
          {orders.length === 0 ? (
            <div className="empty-state">You haven&apos;t placed any orders yet.</div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Product ID</th>
                    <th>Quantity</th>
                    <th>Total Price</th>
                    <th>Status</th>
                    <th>Order Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>Product #{order.productId}</td>
                      <td>{order.quantity}</td>
                      <td>₹{order.totalPrice.toLocaleString()}</td>
                      <td>
                        <span className={`status-badge status-${order.status}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>{order.orderDate ? new Date(order.orderDate).toLocaleString() : '—'}</td>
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
            <div className="empty-state">No simulated payment records yet.</div>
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
    </main>
  );
}
