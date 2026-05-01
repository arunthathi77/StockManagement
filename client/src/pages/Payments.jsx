import { useEffect, useState } from 'react';
import { FiCreditCard, FiCheck, FiAlertTriangle } from 'react-icons/fi';
import api from '../api/axios';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [processing, setProcessing] = useState(null);

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 3000); };

  const fetch = async () => {
    setLoading(true);
    try { const r = await api.get('/payments'); setPayments(r.data.payments || []); }
    catch { showAlert('error', 'Failed to load payments'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const markPaid = async (id) => {
    setProcessing(id);
    try {
      await api.put(`/payments/${id}`, { status: 'paid', payment_method: 'cash' });
      showAlert('success', `Payment #${id} marked as paid`);
      fetch();
    } catch (err) { showAlert('error', err.response?.data?.message || 'Update failed'); }
    finally { setProcessing(null); }
  };

  const statusBadge = (s) => {
    const map = { paid: 'success', pending: 'warning', failed: 'danger', refunded: 'info' };
    return <span className={`badge ${map[s] || 'neutral'}`}>{s.toUpperCase()}</span>;
  };

  const summary = payments.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    acc.total_collected = (acc.total_collected || 0) + (p.status === 'paid' ? Number(p.amount) : 0);
    return acc;
  }, {});

  return (
    <>
      {alert && <div className={`alert-box ${alert.type}`} style={{ marginBottom: 16 }}>{alert.type === 'success' ? <FiCheck /> : <FiAlertTriangle />} {alert.msg}</div>}

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        {[
          { label: 'Pending', value: summary.pending || 0, color: 'orange' },
          { label: 'Paid', value: summary.paid || 0, color: 'green' },
          { label: 'Collected (₹)', value: `₹${Number(summary.total_collected || 0).toLocaleString('en-IN')}`, color: 'blue' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.color}`}><FiCreditCard /></div>
            <div className="stat-info"><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
          </div>
        ))}
      </div>

      <div className="section-card">
        <div className="section-header">
          <h2><span className="section-icon"><FiCreditCard /></span> Payment Records</h2>
        </div>
        <div className="section-body" style={{ padding: 0 }}>
          {loading ? <div className="loading-container"><div className="spinner" /></div> : (
            payments.length === 0 ? <div className="empty-state"><div className="empty-state-icon">💳</div><h3>No payments found</h3></div> : (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>#</th><th>Order ID</th><th>Customer</th><th>Product</th><th>Amount</th><th>Method</th><th>Status</th><th>Paid At</th><th>Action</th></tr></thead>
                  <tbody>
                    {payments.map((p, i) => (
                      <tr key={p.id}>
                        <td>{i + 1}</td>
                        <td><strong>#{p.order_id}</strong></td>
                        <td>{p.username || '—'}</td>
                        <td>{p.product_name || '—'}</td>
                        <td><strong>₹{Number(p.amount).toLocaleString('en-IN')}</strong></td>
                        <td>{p.payment_method}</td>
                        <td>{statusBadge(p.status)}</td>
                        <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.paid_at ? new Date(p.paid_at).toLocaleDateString('en-IN') : '—'}</td>
                        <td>
                          {p.status === 'pending' ? (
                            <button className="btn btn-sm btn-green" onClick={() => markPaid(p.id)} disabled={processing === p.id}>
                              {processing === p.id ? '...' : <><FiCheck /> Mark Paid</>}
                            </button>
                          ) : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>No action</span>}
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
