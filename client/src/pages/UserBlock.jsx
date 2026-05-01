import { useEffect, useState } from 'react';
import { FiUsers, FiCheck, FiAlertTriangle, FiShield, FiUserX } from 'react-icons/fi';
import api from '../api/axios';

export default function UserBlock() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [processing, setProcessing] = useState(null);

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 3000); };

  const fetch = async () => {
    setLoading(true);
    try { const r = await api.get('/users'); setUsers(r.data.users || []); }
    catch { showAlert('error', 'Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const toggleBlock = async (u) => {
    const action = u.status === 'active' ? 'Block' : 'Unblock';
    if (!window.confirm(`${action} user "${u.username}"?`)) return;
    setProcessing(u.id);
    try {
      await api.put(`/users/${u.id}/block`);
      showAlert('success', `User "${u.username}" ${action.toLowerCase()}ed`);
      fetch();
    } catch (err) { showAlert('error', err.response?.data?.message || 'Action failed'); }
    finally { setProcessing(null); }
  };

  const active = users.filter(u => u.status === 'active').length;
  const blocked = users.filter(u => u.status === 'blocked').length;

  return (
    <>
      {alert && <div className={`alert-box ${alert.type}`} style={{ marginBottom: 16 }}>{alert.type === 'success' ? <FiCheck /> : <FiAlertTriangle />} {alert.msg}</div>}

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        {[
          { label: 'Total Users', value: users.length, color: 'blue', icon: FiUsers },
          { label: 'Active', value: active, color: 'green', icon: FiShield },
          { label: 'Blocked', value: blocked, color: 'red', icon: FiUserX },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.color}`}><s.icon /></div>
            <div className="stat-info"><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
          </div>
        ))}
      </div>

      <div className="section-card">
        <div className="section-header">
          <h2><span className="section-icon"><FiUsers /></span> Customer Accounts</h2>
        </div>
        <div className="section-body" style={{ padding: 0 }}>
          {loading ? <div className="loading-container"><div className="spinner" /></div> : (
            users.length === 0 ? <div className="empty-state"><div className="empty-state-icon">👥</div><h3>No users registered</h3></div> : (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>#</th><th>Username</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Action</th></tr></thead>
                  <tbody>
                    {users.map((u, i) => (
                      <tr key={u.id}>
                        <td>{i + 1}</td>
                        <td><strong>{u.username}</strong></td>
                        <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{u.email}</td>
                        <td><span className="badge purple">{u.role}</span></td>
                        <td><span className={`badge ${u.status === 'active' ? 'success' : 'danger'}`}>{u.status}</span></td>
                        <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                        <td>
                          <label className="toggle" title={u.status === 'active' ? 'Block user' : 'Unblock user'}>
                            <input type="checkbox" checked={u.status === 'active'} onChange={() => toggleBlock(u)} disabled={processing === u.id} />
                            <span className="toggle-slider" />
                          </label>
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
