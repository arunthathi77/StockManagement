import { useEffect, useState } from 'react';
import { FiShoppingCart, FiCheck, FiAlertTriangle } from 'react-icons/fi';
import api from '../api/axios';

export default function OrderReceive() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [processing, setProcessing] = useState(null);

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 3000); };

  const fetch = async () => {
    setLoading(true);
    try {
      const r = await api.get('/orders?status=pending');
      setOrders(r.data.orders || []);
    } catch { showAlert('error', 'Failed to load orders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const accept = async (id) => {
    setProcessing(id);
    try {
      await api.put(`/orders/${id}/accept`);
      showAlert('success', `Order #${id} accepted!`);
      fetch();
    } catch (err) { showAlert('error', err.response?.data?.message || 'Failed to accept order'); }
    finally { setProcessing(null); }
  };

  return (
    <>
      {alert && <div className={`alert-box ${alert.type}`} style={{ marginBottom: 16 }}>{alert.type === 'success' ? <FiCheck /> : <FiAlertTriangle />} {alert.msg}</div>}
      <div className="section-card">
        <div className="section-header">
          <h2><span className="section-icon"><FiShoppingCart /></span> Incoming Orders</h2>
          <span className="badge warning">{orders.length} Pending</span>
        </div>
        <div className="section-body" style={{ padding: 0 }}>
          {loading ? <div className="loading-container"><div className="spinner" /></div> : (
            orders.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon">🛍️</div><h3>No pending orders</h3><p>All orders have been processed</p></div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>#</th><th>Order ID</th><th>Customer</th><th>Product</th><th>Qty</th><th>Total</th><th>Date</th><th>Action</th></tr></thead>
                  <tbody>
                    {orders.map((o, i) => (
                      <tr key={o.id}>
                        <td>{i + 1}</td>
                        <td><strong>#{o.id}</strong></td>
                        <td>{o.username || '—'}</td>
                        <td>{o.product_name || '—'}</td>
                        <td>{o.quantity}</td>
                        <td><strong>₹{Number(o.total_price).toLocaleString('en-IN')}</strong></td>
                        <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                        <td>
                          <button className="btn btn-sm btn-green" onClick={() => accept(o.id)} disabled={processing === o.id}>
                            {processing === o.id ? '...' : <><FiCheck /> Accept</>}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </div>
      </div>
    </>
  );
}
