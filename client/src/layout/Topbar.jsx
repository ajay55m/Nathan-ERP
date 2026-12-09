import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBars,
  faMagnifyingGlass,
  faMoon,
  faSun,
  faBell,
  faUser,
  faRightFromBracket,
  faChevronDown,
  faCircleExclamation,
  faClock,
} from '@fortawesome/free-solid-svg-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useItems } from '../context/ItemsContext';
import { useSettings } from '../context/SettingsContext';
import { resolveMenuIcon } from '../config/menuConfig';
import api from '../api/axios';

export default function Topbar({ onToggleSidebar, onOpenProfile }) {
  const { darkMode, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { flatMenus, getEffectivePermissions } = useSettings();
  const { items } = useItems();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [showUser, setShowUser] = useState(false);

  const notifRef = useRef(null);
  const userRef = useRef(null);
  const searchRef = useRef(null);

  const { data: stats } = useQuery({
    queryKey: ['emiStats'],
    queryFn: async () => (await api.get('/emi/stats')).data,
  });

  const { data: webOverview } = useQuery({
    queryKey: ['website-admin-overview'],
    queryFn: async () => (await api.get('/website/admin/overview')).data,
    staleTime: 30000,
  });

  const notifications = useMemo(() => {
    const list = [];
    if ((webOverview?.summary?.pendingOrdersCount || 0) > 0) {
      list.push({
        id: 'web-orders',
        title: `${webOverview.summary.pendingOrdersCount} Pending Online Orders`,
        time: 'Website store',
        route: '/sales/website-carts',
        type: 'warning',
      });
    }
    if ((stats?.overdue?.count || 0) > 0) {
      list.push({
        id: 'overdue',
        title: `${stats.overdue.count} Overdue EMIs (₹${Number(stats.overdue.amount || 0).toLocaleString('en-IN')})`,
        time: 'Action required',
        route: '/emi/due?tab=overdue',
        type: 'danger',
      });
    }
    if ((stats?.today?.count || 0) > 0) {
      list.push({
        id: 'today',
        title: `${stats.today.count} EMIs Due Today (₹${Number(stats.today.amount || 0).toLocaleString('en-IN')})`,
        time: 'Due today',
        route: '/emi/due?tab=today',
        type: 'warning',
      });
    }
    if ((stats?.upcoming?.count || 0) > 0) {
      list.push({
        id: 'upcoming',
        title: `${stats.upcoming.count} Upcoming EMIs in next 30 days`,
        time: 'Scheduled',
        route: '/emi/due?tab=upcoming',
        type: 'info',
      });
    }
    const lowStock = items.filter((i) => i.stock <= i.reorderLevel);
    if (lowStock.length > 0) {
      list.push({
        id: 'low-stock',
        title: `${lowStock.length} Low / Out-of-Stock Items`,
        time: 'Stock alert',
        route: '/stock/alerts',
        type: 'warning',
      });
    }
    return list;
  }, [stats, items, webOverview]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUser(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSearch(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchMatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    const effectiveAccess = getEffectivePermissions(user);
    return flatMenus
      .filter((r) => {
        if (user && effectiveAccess[r.id] === false) return false;
        return r.label.toLowerCase().includes(q) || r.parent.toLowerCase().includes(q);
      })
      .slice(0, 8);
  }, [search, flatMenus, getEffectivePermissions, user]);

  const initials = (user?.name || 'NO')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="topbar no-print">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          title="Toggle Sidebar"
        >
          <FontAwesomeIcon icon={faBars} />
        </button>

        <div className="global-search" ref={searchRef}>
          <FontAwesomeIcon icon={faMagnifyingGlass} className="global-search-icon" />
          <input
            type="text"
            className="global-search-input"
            placeholder="Jump to POS, Website Orders, EMI, WhatsApp, Stock..."
            value={search}
            onFocus={() => setShowSearch(true)}
            onChange={(e) => {
              setSearch(e.target.value);
              setShowSearch(true);
            }}
          />
          {showSearch && search.trim() && (
            <div className="search-results-dropdown">
              {searchMatches.length === 0 ? (
                <div style={{ padding: '10px 12px', color: 'var(--text-muted)', fontSize: 13 }}>
                  No matching pages found
                </div>
              ) : (
                searchMatches.map((item) => (
                  <div
                    key={item.route}
                    className="search-result-item"
                    onClick={() => {
                      navigate(item.route);
                      setSearch('');
                      setShowSearch(false);
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <FontAwesomeIcon icon={resolveMenuIcon(item)} style={{ color: 'var(--primary)' }} />
                      <span>{item.label}</span>
                    </span>
                    <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{item.parent}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          <FontAwesomeIcon icon={darkMode ? faSun : faMoon} />
        </button>

        <div className="dropdown-wrapper" ref={notifRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setShowNotif((p) => !p);
              setShowUser(false);
            }}
            aria-label="Notifications"
            title="Notifications"
          >
            <FontAwesomeIcon icon={faBell} />
            {notifications.length > 0 && (
              <span className="notif-badge">{notifications.length}</span>
            )}
          </button>

          {showNotif && (
            <div className="dropdown-menu" style={{ width: 320 }}>
              <div className="dropdown-header">
                <span>Live Alerts</span>
                <span className="badge badge-danger">{notifications.length} Active</span>
              </div>
              {notifications.length === 0 ? (
                <div style={{ padding: 16, fontSize: 13, color: 'var(--text-muted)' }}>
                  All EMIs and stock levels are up to date.
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className="dropdown-item"
                    onClick={() => {
                      setShowNotif(false);
                      navigate(n.route);
                    }}
                  >
                    <FontAwesomeIcon
                      icon={faCircleExclamation}
                      style={{
                        color: n.type === 'danger' ? 'var(--danger)' : 'var(--warning)',
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500, fontSize: 13 }}>{n.title}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                        <FontAwesomeIcon icon={faClock} style={{ marginRight: 4 }} />
                        {n.time}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="dropdown-wrapper" ref={userRef}>
          <button
            type="button"
            className="user-pill"
            onClick={() => {
              setShowUser((p) => !p);
              setShowNotif(false);
            }}
          >
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <div className="user-name">{user?.name || 'Nathan Owner'}</div>
              <div className="user-role">{user?.role || 'OWNER'}</div>
            </div>
            <FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 11, color: 'var(--text-muted)' }} />
          </button>

          {showUser && (
            <div className="dropdown-menu">
              <div className="dropdown-header">
                <span>Signed in</span>
                <span style={{ fontSize: 11.5, fontWeight: 500 }}>{user?.role || 'OWNER'}</span>
              </div>
              <div
                className="dropdown-item"
                onClick={() => {
                  setShowUser(false);
                  onOpenProfile?.();
                }}
              >
                <FontAwesomeIcon icon={faUser} />
                <span>My Profile</span>
              </div>
              <div
                className="dropdown-item"
                style={{ color: 'var(--danger)' }}
                onClick={() => {
                  setShowUser(false);
                  logout();
                  navigate('/login', { replace: true });
                }}
              >
                <FontAwesomeIcon icon={faRightFromBracket} />
                <span>Logout</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
