import { useEffect, useState } from 'react';
import { FiBox, FiShoppingCart, FiDollarSign, FiUsers, FiAlertTriangle, FiTrendingUp, FiCheckCircle, FiClock } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../api/axios';

const StatCard = ({ icon: Icon, label, value, color, trend }) => (
  <div className="stat-card">
    <div className={`stat-icon ${color}`}><Icon /></div>
    <div className="stat-info">
      <div className="stat-value">{value ?? '—'}</div>
      <div className="stat-label">{label}</div>
      {trend && <div className={`stat-trend ${trend.dir}`}>{trend.text}</div>}
    </div>
  </div>
);

const PIE_COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6'];

export default function DashboardHome({ setActivePage }) {
  const [stock, setStock]     = useState(null);
  const [orders, setOrders]   = useState(null);
  const [payments, setPayments] = useState(null);
  const [users, setUsers]     = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/stock/stats'),
      api.get('/orders/stats'),
      api.get('/payments/stats'),
      api.get('/users/stats'),
      api.get('/stock'),
    ]).then(([s, o, p, u, pr]) => {
      setStock(s.data.stats);
      setOrders(o.data.stats);
      setPayments(p.data.stats);
      setUsers(u.data.stats);
      setProducts(pr.data.products || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-container"><div className="spinner" /></div>;

  const orderPie = [
    { name: 'Accepted', value: Number(orders?.accepted_orders || 0) },
    { name: 'Pending',  value: Number(orders?.pending_orders  || 0) },
    { name: 'Cancelled',value: Number(orders?.cancelled_orders|| 0) },
    { name: 'Completed',value: Number(orders?.completed_orders|| 0) },
  ].filter(d => d.value > 0);

  const topProducts = [...products].sort((a, b) => b.quantity - a.quantity).slice(0, 6);

  return (
    <>
      <div className="stats-grid">
        <StatCard icon={FiBox}          label="Total Products"   value={stock?.total_products}  color="red"    />
        <StatCard icon={FiAlertTriangle} label="Low Stock Items"  value={stock?.low_stock_count} color="orange" trend={{ dir: 'down', text: '⚠ Needs restock' }} />
        <StatCard icon={FiShoppingCart}  label="Pending Orders"   value={orders?.pending_orders} color="blue"  />
        <StatCard icon={FiCheckCircle}   label="Paid Payments"    value={payments?.paid_count}   color="green" />
        <StatCard icon={FiUsers}         label="Active Users"     value={users?.active_users}    color="purple"/>
        <StatCard icon={FiDollarSign}    label="Revenue Collected" value={`₹${Number(payments?.total_collected || 0).toLocaleString('en-IN')}`} color="green" />
      </div>

      <div className="charts-grid">
        <div className="section-card">
          <div className="section-header">
            <h2><span className="section-icon"><FiTrendingUp /></span> Stock Levels (Top 6)</h2>
          </div>
          <div className="section-body">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={topProducts} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip formatter={(v) => [v, 'Qty']} />
                <Bar dataKey="quantity" fill="#c0392b" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="section-card">
          <div className="section-header">
            <h2><span className="section-icon"><FiShoppingCart /></span> Order Status</h2>
          </div>
          <div className="section-body">
            {orderPie.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={orderPie} cx="50%" cy="45%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                    {orderPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state" style={{ padding: '40px 0' }}>
                <div className="empty-state-icon">📦</div>
                <p>No orders yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="section-card">
        <div className="section-header">
          <h2><span className="section-icon"><FiClock /></span> Quick Actions</h2>
        </div>
        <div className="section-body" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {[
            { label: '+ Add Stock',      key: 'stock',    cls: 'btn-red'   },
            { label: '📦 View Orders',   key: 'orders',   cls: 'btn-ghost' },
            { label: '💰 Payments',      key: 'payments', cls: 'btn-ghost' },
            { label: '👥 Manage Users',  key: 'users',    cls: 'btn-ghost' },
            { label: '📊 View Reports',  key: 'reports',  cls: 'btn-ghost' },
          ].map(a => (
            <button key={a.key} className={`btn ${a.cls}`} onClick={() => setActivePage(a.key)}>
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
