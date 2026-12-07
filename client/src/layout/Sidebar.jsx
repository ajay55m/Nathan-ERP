import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { menuConfig } from '../config/menuConfig';

export default function Sidebar({ collapsed, mobileOpen, onCloseMobile }) {
  const location = useLocation();
  const navigate = useNavigate();

  const isSubActive = (sub) =>
    location.pathname === sub.route ||
    Boolean(sub.matchPrefixes?.some((prefix) => location.pathname.startsWith(prefix)));

  const findActiveGroup = () => {
    const match = menuConfig.find(
      (item) => !item.hidden && item.submenus?.some((sub) => !sub.hidden && isSubActive(sub))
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
          {menuConfig
            .filter((item) => !item.hidden)
            .map((item) => {
              const visibleSubmenus = (item.submenus || []).filter((sub) => !sub.hidden);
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
                      <FontAwesomeIcon icon={item.icon} className="nav-icon" />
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
                          className={({ isActive }) =>
                            `nav-subitem ${isActive || isSubActive(sub) ? 'active' : ''}`
                          }
                        >
                          <FontAwesomeIcon icon={sub.icon} className="nav-icon" style={{ fontSize: 13 }} />
                          <span className="nav-label">{sub.label}</span>
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
        </nav>
      </aside>
    </>
  );
}
