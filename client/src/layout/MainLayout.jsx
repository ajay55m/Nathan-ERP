import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';

export default function MainLayout() {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleToggleSidebar = () => {
    if (window.innerWidth <= 992) {
      setMobileOpen((prev) => !prev);
    } else {
      setCollapsed((prev) => !prev);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className={`main-wrapper ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <Topbar
          onToggleSidebar={handleToggleSidebar}
          onOpenProfile={() => setProfileOpen(true)}
        />
        <main className="page-content">
          <Outlet />
        </main>
      </div>

      <Modal
        isOpen={profileOpen}
        title="Staff Profile"
        size="sm"
        onClose={() => setProfileOpen(false)}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setProfileOpen(false)}>
            Close
          </button>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Full Name</div>
            <div style={{ fontWeight: 600 }}>{user?.name || 'Nathan Owner'}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Role</div>
            <div style={{ fontWeight: 600 }}>{user?.role || 'OWNER'}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Branch</div>
            <div style={{ fontWeight: 600 }}>{user?.branch || 'Nathan & Co Salem Main'}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Mobile</div>
            <div style={{ fontWeight: 600 }}>{user?.mobile || '9999999999'}</div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
