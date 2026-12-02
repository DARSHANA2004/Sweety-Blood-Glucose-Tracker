import React from 'react';
import Sidebar from '../components/Sidebar';

export default function DashboardLayout({
  activePage,
  onNavigate,
  user,
  onLogout,
  children,
}) {
  return (
    <div className="dashboard-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        user={user}
        onLogout={onLogout}
      />
      <main className="dashboard-main">{children}</main>
    </div>
  );
}
