import { useEffect, useState } from 'react';
import { FiDollarSign, FiEdit2, FiCheck, FiX, FiAlertTriangle } from 'react-icons/fi';
import api from '../api/axios';

export default function SparePrices() {
  const [products, setProducts] = useState([]);
  const [editId, setEditId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 3000); };

  const fetch = async () => {
    setLoading(true);
    try { const r = await api.get('/price'); setProducts(r.data.products || []); }
    catch { showAlert('error', 'Failed to load prices'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const startEdit = (p) => { setEditId(p.id); setEditPrice(p.price); };
  const cancelEdit = () => { setEditId(null); setEditPrice(''); };

  const savePrice = async (id) => {
    if (editPrice === '' || isNaN(editPrice) || Number(editPrice) < 0) { showAlert('error', 'Enter a valid price'); return; }
    try {
      await api.put(`/price/${id}`, { price: Number(editPrice) });
      showAlert('success', 'Price updated!');
      setEditId(null);
      fetch();
    } catch (err) { showAlert('error', err.response?.data?.message || 'Update failed'); }
  };

  return (
    <>
      {alert && <div className={`alert-box ${alert.type}`} style={{ marginBottom: 16 }}>{alert.type === 'success' ? <FiCheck /> : <FiAlertTriangle />} {alert.msg}</div>}
      <div className="section-card">
        <div className="section-header">
          <h2><span className="section-icon"><FiDollarSign /></span> Spare Part Prices</h2>
          <span className="badge info">{products.length} items</span>
        </div>
        <div className="section-body" style={{ padding: 0 }}>
          {loading ? <div className="loading-container"><div className="spinner" /></div> : (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>#</th><th>Product Name</th><th>Category</th><th>Current Price (₹)</th><th>Last Updated</th><th>Action</th></tr></thead>
                <tbody>
                  {products.map((p, i) => (
                    <tr key={p.id}>
                      <td>{i + 1}</td>
                      <td><strong>{p.name}</strong></td>
                      <td><span className="badge info">{p.category}</span></td>
                      <td>
                        {editId === p.id ? (
                          <input type="number" min="0" step="0.01" value={editPrice} onChange={e => setEditPrice(e.target.value)}
                            style={{ width: 110, padding: '6px 10px', border: '2px solid var(--primary-light)', borderRadius: 8, fontSize: 14, outline: 'none' }}
                            autoFocus onKeyDown={e => { if (e.key === 'Enter') savePrice(p.id); if (e.key === 'Escape') cancelEdit(); }} />
                        ) : (
                          <strong>₹{Number(p.price).toLocaleString('en-IN')}</strong>
                        )}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(p.updated_at).toLocaleDateString('en-IN')}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          {editId === p.id ? (
                            <>
                              <button className="btn btn-sm btn-green" onClick={() => savePrice(p.id)}><FiCheck /> Save</button>
                              <button className="btn btn-sm btn-ghost" onClick={cancelEdit}><FiX /></button>
                            </>
                          ) : (
                            <button className="btn btn-sm btn-outline" onClick={() => startEdit(p)}><FiEdit2 /> Edit</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
