import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight, faRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { resolveMenuIcon } from '../config/menuConfig';

export default function Sidebar({ collapsed, mobileOpen, onCloseMobile }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { menus, getEffectivePermissions } = useSettings();
  const { user, logout } = useAuth();

  const effectiveAccess = getEffectivePermissions(user);
  const canAccessMenu = (id) => {
    if (!user) return true;
    if (user.role === 'OWNER' && id === 'settings-permissions') return true;
    if (user.role === 'OWNER' && effectiveAccess[id] === undefined) return true;
    return effectiveAccess[id] !== false;
  };

  const getVisibleSubmenus = (item) =>
    (item.submenus || []).filter((sub) => !sub.hidden && canAccessMenu(sub.id));

  const visibleMenus = menus.filter((item) => {
    if (item.hidden) return false;
    if (item.submenus && item.submenus.length > 0) {
      return getVisibleSubmenus(item).length > 0;
    }
    return canAccessMenu(item.id);
  });

  const currentFull = `${location.pathname}${location.search}`;
  const isSubActive = (sub) => {
    if (sub.route?.includes('?')) {
      if (currentFull === sub.route) return true;
      if (
        sub.route === '/emi/reminders?tab=templates' &&
        location.pathname === '/emi/reminders' &&
        !location.search
      ) {
        return true;
      }
      return false;
    }
    return (
      location.pathname === sub.route ||
      Boolean(sub.matchPrefixes?.some((prefix) => location.pathname.startsWith(prefix)))
    );
  };

  const findActiveGroup = () => {
    const match = visibleMenus.find(
      (item) => item.submenus?.some((sub) => !sub.hidden && isSubActive(sub))
    );
    return match ? match.id : '';
  };

  const [openMenu, setOpenMenu] = useState(findActiveGroup);

  useEffect(() => {
    const active = findActiveGroup();
    if (active) setOpenMenu(active);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const handleParentClick = (item) => {
    if (item.route) {
      navigate(item.route);
      onCloseMobile?.();
      return;
    }
    if (collapsed) {
      const firstSub = item.submenus?.[0];
      if (firstSub) {
        navigate(firstSub.route);
        onCloseMobile?.();
      }
      return;
    }
    setOpenMenu((prev) => (prev === item.id ? '' : item.id));
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'show' : ''}`}
        onClick={onCloseMobile}
      />
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo" style={{ fontWeight: 800 }}>
            N
          </div>
          <div className="brand-text">
            <span className="brand-name">Nathan &amp; Co</span>
            <span className="brand-sub">EMI &amp; Retail ERP</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main Navigation">
          {visibleMenus.map((item) => {
              const visibleSubmenus = getVisibleSubmenus(item);
              const hasSub = Boolean(visibleSubmenus.length);
              const isExpanded = openMenu === item.id;
              const isActiveParent = item.route
                ? location.pathname === item.route
                : visibleSubmenus.some((sub) => isSubActive(sub));

              return (
                <div className="nav-group" key={item.id}>
                  <button
                    type="button"
                    title={collapsed ? item.label : undefined}
                    className={`nav-item-btn ${isActiveParent ? 'active' : ''}`}
                    onClick={() => handleParentClick(item)}
                  >
                    <span className="nav-item-left">
                      <FontAwesomeIcon icon={resolveMenuIcon(item)} className="nav-icon" />
                      <span className="nav-label">{item.label}</span>
                    </span>
                    {hasSub && (
                      <FontAwesomeIcon
                        icon={faChevronRight}
                        className={`nav-chevron ${isExpanded ? 'rotated' : ''}`}
                      />
                    )}
                  </button>

                  {hasSub && (
                    <div className={`nav-submenu ${isExpanded ? 'open' : ''}`}>
                      {visibleSubmenus.map((sub) => (
                        <NavLink
                          key={sub.id}
                          to={sub.route}
                          onClick={onCloseMobile}
                          className={({ isActive }) => {
                            const active = sub.route?.includes('?')
                              ? isSubActive(sub)
                              : isActive || isSubActive(sub);
                            return `nav-subitem ${active ? 'active' : ''}`;
                          }}
                        >
                          <FontAwesomeIcon icon={resolveMenuIcon(sub)} className="nav-icon" style={{ fontSize: 13 }} />
                          <span className="nav-label">{sub.label}</span>
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-logout-btn"
            title={collapsed ? 'Logout' : undefined}
            onClick={() => {
              logout();
              onCloseMobile?.();
              navigate('/login', { replace: true });
            }}
          >
            <FontAwesomeIcon icon={faRightFromBracket} className="nav-icon" />
            <span className="nav-label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
