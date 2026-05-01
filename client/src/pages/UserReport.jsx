import { useEffect, useState } from 'react';
import { FiFileText, FiAlertTriangle, FiRefreshCw } from 'react-icons/fi';
import api from '../api/axios';

const activityColor = (activity) => {
  if (activity.toLowerCase().includes('login')) return 'info';
  if (activity.toLowerCase().includes('block')) return 'danger';
  if (activity.toLowerCase().includes('cancel')) return 'danger';
  if (activity.toLowerCase().includes('add') || activity.toLowerCase().includes('accept')) return 'success';
  if (activity.toLowerCase().includes('update') || activity.toLowerCase().includes('price')) return 'warning';
  return 'neutral';
};

export default function UserReport() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [filter, setFilter] = useState('');

  const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 3000); };

  const fetch = async () => {
    setLoading(true);
    try { const r = await api.get('/reports'); setReports(r.data.reports || []); }
    catch { showAlert('error', 'Failed to load reports'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const filtered = filter
    ? reports.filter(r => r.activity.toLowerCase().includes(filter.toLowerCase()) || r.username?.toLowerCase().includes(filter.toLowerCase()))
    : reports;

  return (
    <>
      {alert && <div className={`alert-box ${alert.type}`} style={{ marginBottom: 16 }}><FiAlertTriangle /> {alert.msg}</div>}
      <div className="section-card">
        <div className="section-header">
          <h2><span className="section-icon"><FiFileText /></span> Activity Report</h2>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <input type="text" placeholder="Filter by user or activity..." value={filter} onChange={e => setFilter(e.target.value)}
              style={{ padding: '8px 14px', border: '2px solid var(--border)', borderRadius: 8, fontSize: 13, outline: 'none', width: 240 }} />
            <button className="btn btn-ghost" onClick={fetch}><FiRefreshCw size={14} /> Refresh</button>
          </div>
        </div>
        <div className="section-body" style={{ padding: 0 }}>
          {loading ? <div className="loading-container"><div className="spinner" /></div> : (
            filtered.length === 0 ? <div className="empty-state"><div className="empty-state-icon">📋</div><h3>No activity found</h3></div> : (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>#</th><th>User</th><th>Email</th><th>Activity</th><th>Details</th><th>Timestamp</th></tr></thead>
                  <tbody>
                    {filtered.map((r, i) => (
                      <tr key={r.id}>
                        <td>{i + 1}</td>
                        <td><strong>{r.username || 'System'}</strong></td>
                        <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.email || '—'}</td>
                        <td><span className={`badge ${activityColor(r.activity)}`}>{r.activity}</span></td>
                        <td style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.details || '—'}</td>
                        <td style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{new Date(r.created_at).toLocaleString('en-IN')}</td>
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
