import { useEffect, useState } from 'react';
import { FiBox, FiPlus, FiEdit2, FiTrash2, FiSearch, FiAlertTriangle, FiX, FiCheck } from 'react-icons/fi';
import api from '../api/axios';

const EMPTY_FORM = { name: '', category: 'Engine', quantity: '', price: '', min_stock: '10' };
const CATEGORIES = ['Engine', 'Brakes', 'Transmission', 'Electrical', 'Suspension', 'Cooling', 'Fuel System', 'Body', 'General'];

export default function StockUpdate() {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);

  const showAlert = (type, msg) => {
    setAlert({ type, msg });
    setTimeout(() => setAlert(null), 3500);
  };

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await api.get('/stock');
      setProducts(res.data.products || []);
      setFiltered(res.data.products || []);
    } catch { showAlert('error', 'Failed to load products'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);
  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(products.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)));
  }, [search, products]);

  const openAdd = () => { setEditItem(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit = (p) => { setEditItem(p); setForm({ name: p.name, category: p.category, quantity: p.quantity, price: p.price, min_stock: p.min_stock }); setModal(true); };

  const handleSave = async () => {
    if (!form.name.trim()) { showAlert('error', 'Product name is required'); return; }
    setSaving(true);
    try {
      if (editItem) {
        await api.put(`/stock/${editItem.id}`, form);
        showAlert('success', 'Product updated successfully');
      } else {
        await api.post('/stock', form);
        showAlert('success', 'Product added successfully');
      }
      setModal(false);
      fetch();
    } catch (err) { showAlert('error', err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try { await api.delete(`/stock/${id}`); showAlert('success', 'Product deleted'); fetch(); }
    catch { showAlert('error', 'Delete failed'); }
  };

  return (
    <>
      {alert && <div className={`alert-box ${alert.type}`} style={{ marginBottom: 16 }}>{alert.type === 'success' ? <FiCheck /> : <FiAlertTriangle />}{alert.msg}</div>}

      <div className="section-card">
        <div className="section-header">
          <h2><span className="section-icon"><FiBox /></span> Spare Parts Inventory</h2>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div className="search-wrapper form-control" style={{ margin: 0 }}>
              <FiSearch className="search-icon" />
              <input type="text" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: 36, padding: '8px 14px 8px 36px', border: '2px solid var(--border)', borderRadius: 8, fontSize: 13, outline: 'none', width: 220 }} />
            </div>
            <button id="btn-add-product" className="btn btn-red" onClick={openAdd}><FiPlus /> Add Product</button>
          </div>
        </div>
        <div className="section-body" style={{ padding: 0 }}>
          {loading ? <div className="loading-container"><div className="spinner" /></div> : (
            filtered.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon">📦</div><h3>No products found</h3><p>Add your first spare part</p></div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead><tr>
                    <th>#</th><th>Product Name</th><th>Category</th>
                    <th>Quantity</th><th>Price (₹)</th><th>Min Stock</th><th>Status</th><th>Actions</th>
                  </tr></thead>
                  <tbody>
                    {filtered.map((p, i) => (
                      <tr key={p.id} className={p.quantity <= p.min_stock ? 'low-stock-row' : ''}>
                        <td>{i + 1}</td>
                        <td><strong>{p.name}</strong>{p.quantity <= p.min_stock && <> <span className="low-stock-indicator" /></>}</td>
                        <td><span className="badge info">{p.category}</span></td>
                        <td><strong>{p.quantity}</strong></td>
                        <td>₹{Number(p.price).toLocaleString('en-IN')}</td>
                        <td>{p.min_stock}</td>
                        <td><span className={`badge ${p.quantity > p.min_stock ? 'success' : 'danger'}`}>{p.quantity > p.min_stock ? 'In Stock' : 'Low Stock'}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button className="btn-icon" onClick={() => openEdit(p)} title="Edit"><FiEdit2 /></button>
                            <button className="btn-icon" onClick={() => handleDelete(p.id, p.name)} title="Delete" style={{ color: 'var(--danger)' }}><FiTrash2 /></button>
                          </div>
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

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>{editItem ? 'Edit Product' : 'Add New Product'}</h3>
              <button className="modal-close" onClick={() => setModal(false)}><FiX /></button>
            </div>
            <div className="form-row">
              <div className="form-control">
                <label>Product Name *</label>
                <input type="text" placeholder="e.g. Brake Pad Set" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="form-control">
                <label>Category</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-control">
                <label>Quantity</label>
                <input type="number" min="0" placeholder="0" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} />
              </div>
              <div className="form-control">
                <label>Price (₹)</label>
                <input type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
              </div>
            </div>
            <div className="form-control">
              <label>Minimum Stock Alert Level</label>
              <input type="number" min="0" placeholder="10" value={form.min_stock} onChange={e => setForm(f => ({ ...f, min_stock: e.target.value }))} />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
              <button id="btn-save-product" className="btn btn-red" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : editItem ? 'Update Product' : 'Add Product'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
