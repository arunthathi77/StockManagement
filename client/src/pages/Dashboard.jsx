import { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import DashboardHome from './DashboardHome';
import StockUpdate from './StockUpdate';
import SparePrices from './SparePrices';
import Payments from './Payments';
import OrderReceive from './OrderReceive';
import OrderCancel from './OrderCancel';
import UserBlock from './UserBlock';
import UserReport from './UserReport';

export default function Dashboard() {
  const [activePage, setActivePage] = useState('home');
  const navigate = useNavigate();

  const pageTitles = {
    home: { title: 'Dashboard Overview', subtitle: 'Welcome back, Owner' },
    stock: { title: 'Stock Management', subtitle: 'Add and update spare parts inventory' },
    prices: { title: 'Spare Prices', subtitle: 'Set and edit product pricing' },
    payments: { title: 'Payment Management', subtitle: 'Track and update payment status' },
    orders: { title: 'Incoming Orders', subtitle: 'View and accept pending orders' },
    cancel: { title: 'Order Cancellation', subtitle: 'Cancel active orders' },
    users: { title: 'User Management', subtitle: 'Block or unblock customer accounts' },
    reports: { title: 'User Reports', subtitle: 'View user activity and audit logs' },
  };

  const current = pageTitles[activePage] || pageTitles.home;

  return (
    <div className="dashboard-layout">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <div className="main-content">
        <Topbar title={current.title} subtitle={current.subtitle} />
        <div className="page-content">
          {activePage === 'home'     && <DashboardHome setActivePage={setActivePage} />}
          {activePage === 'stock'    && <StockUpdate />}
          {activePage === 'prices'   && <SparePrices />}
          {activePage === 'payments' && <Payments />}
          {activePage === 'orders'   && <OrderReceive />}
          {activePage === 'cancel'   && <OrderCancel />}
          {activePage === 'users'    && <UserBlock />}
          {activePage === 'reports'  && <UserReport />}
        </div>
      </div>
    </div>
  );
}
