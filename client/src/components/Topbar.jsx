import { useAuth } from '../context/AuthContext';
import { FiBell, FiShield } from 'react-icons/fi';

export default function Topbar({ title, subtitle }) {
  const { user } = useAuth();
  const now = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="topbar-title">{title}</div>
        <div className="topbar-subtitle">{subtitle} &bull; {now}</div>
      </div>
      <div className="topbar-right">
        <div className="topbar-badge">
          <FiShield size={14} />
          {user?.username || 'Owner'}
        </div>
      </div>
    </header>
  );
}
