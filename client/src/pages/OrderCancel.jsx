import { useEffect, useState } from 'react';
import { FiX, FiCheck, FiAlertTriangle } from 'react-icons/fi';
import api from '../api/axios';

export default function OrderCancel() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [processing, setProcessing] = useState(null);
  const [reasonModal, setReasonModal] = useState(null);
  const [reason, setReason] = useState('');

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 3000); };

  const fetch = async () => {
    setLoading(true);
    try {
      const [p, a] = await Promise.all([api.get('/orders?status=pending'), api.get('/orders?status=accepted')]);
      setOrders([...(p.data.orders || []), ...(a.data.orders || [])]);
    } catch { showAlert('error', 'Failed to load orders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const openCancel = (o) => { setReasonModal(o); setReason(''); };

  const confirmCancel = async () => {
    if (!reasonModal) return;
    setProcessing(reasonModal.id);
    try {
      await api.put(`/orders/${reasonModal.id}/cancel`, { reason });
      showAlert('success', `Order #${reasonModal.id} cancelled`);
      setReasonModal(null);
      fetch();
    } catch (err) { showAlert('error', err.response?.data?.message || 'Cancel failed'); }
    finally { setProcessing(null); }
  };

  const statusBadge = (s) => {
    const map = { pending: 'warning', accepted: 'success', cancelled: 'danger', completed: 'info' };
    return <span className={`badge ${map[s] || 'neutral'}`}>{s}</span>;
  };

  return (
    <>
      {alert && <div className={`alert-box ${alert.type}`} style={{ marginBottom: 16 }}>{alert.type === 'success' ? <FiCheck /> : <FiAlertTriangle />} {alert.msg}</div>}
      <div className="section-card">
        <div className="section-header">
          <h2><span className="section-icon"><FiX /></span> Order Cancellation</h2>
          <span className="badge neutral">{orders.length} cancellable</span>
        </div>
        <div className="section-body" style={{ padding: 0 }}>
          {loading ? <div className="loading-container"><div className="spinner" /></div> : (
            orders.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon">✅</div><h3>No orders to cancel</h3></div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>#</th><th>Order ID</th><th>Customer</th><th>Product</th><th>Qty</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {orders.map((o, i) => (
                      <tr key={o.id}>
                        <td>{i + 1}</td>
                        <td><strong>#{o.id}</strong></td>
                        <td>{o.username || '—'}</td>
                        <td>{o.product_name || '—'}</td>
                        <td>{o.quantity}</td>
                        <td>₹{Number(o.total_price).toLocaleString('en-IN')}</td>
                        <td>{statusBadge(o.status)}</td>
                        <td>
                          <button className="btn btn-sm btn-danger" onClick={() => openCancel(o)}>
                            <FiX /> Cancel Order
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

      {reasonModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setReasonModal(null)}>
          <div className="modal" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <h3>Cancel Order #{reasonModal.id}?</h3>
              <button className="modal-close" onClick={() => setReasonModal(null)}><FiX /></button>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 16 }}>
              This will cancel the order for <strong>{reasonModal.product_name}</strong> by <strong>{reasonModal.username}</strong>.
            </p>
            <div className="form-control">
              <label>Reason for cancellation (optional)</label>
              <textarea rows={3} placeholder="e.g. Out of stock, customer request..." value={reason}
                onChange={e => setReason(e.target.value)} style={{ resize: 'vertical' }} />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setReasonModal(null)}>Keep Order</button>
              <button className="btn btn-danger" onClick={confirmCancel} disabled={processing === reasonModal.id}
                style={{ background: 'var(--danger)', color: 'white' }}>
                {processing === reasonModal.id ? 'Cancelling...' : 'Yes, Cancel Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
