import { useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

export default function DashboardLayout({ title, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function closeSidebar() {
    setSidebarOpen(false);
  }

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={closeSidebar}
        />
      )}
      <Sidebar isOpen={sidebarOpen} onNavigate={closeSidebar} />
      <div className="app-main">
        <Header title={title} onMenuClick={() => setSidebarOpen(true)} />
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
