import { useAuth } from '../context/AuthContext';
import { FiPackage, FiBox, FiDollarSign, FiShoppingCart, FiX, FiUsers, FiFileText, FiLogOut, FiHome } from 'react-icons/fi';

const NAV = [
  { key: 'home',     label: 'Dashboard',      icon: FiHome,         section: 'OVERVIEW' },
  { key: 'stock',    label: 'Stock Update',    icon: FiBox,          section: 'INVENTORY' },
  { key: 'prices',   label: 'Spare Prices',    icon: FiDollarSign,   section: 'INVENTORY' },
  { key: 'orders',   label: 'Order Receive',   icon: FiShoppingCart, section: 'ORDERS' },
  { key: 'cancel',   label: 'Order Cancel',    icon: FiX,            section: 'ORDERS' },
  { key: 'payments', label: 'Payments',        icon: FiPackage,      section: 'FINANCE' },
  { key: 'users',    label: 'User Block',      icon: FiUsers,        section: 'USERS' },
  { key: 'reports',  label: 'User Report',     icon: FiFileText,     section: 'USERS' },
];

export default function Sidebar({ activePage, setActivePage }) {
  const { user, logout } = useAuth();

  let lastSection = '';
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon"><FiPackage /></div>
        <div className="sidebar-logo-text">
          <h2>Owner Panel</h2>
          <span>Inventory System</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV.map(item => {
          const showSection = item.section !== lastSection;
          if (showSection) lastSection = item.section;
          const Icon = item.icon;
          return (
            <div key={item.key}>
              {showSection && <div className="nav-section-title">{item.section}</div>}
              <button
                className={`nav-item ${activePage === item.key ? 'active' : ''}`}
                onClick={() => setActivePage(item.key)}
                id={`nav-${item.key}`}
              >
                <Icon className="nav-icon" />
                {item.label}
              </button>
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {user?.username?.charAt(0).toUpperCase() || 'O'}
          </div>
          <div className="sidebar-user-info">
            <strong>{user?.username || 'Owner'}</strong>
            <span>Owner</span>
          </div>
          <button className="btn-logout" onClick={logout} title="Logout" id="btn-logout">
            <FiLogOut />
          </button>
        </div>
      </div>
    </aside>
  );
}
