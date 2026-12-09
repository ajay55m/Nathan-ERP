import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBarsStaggered } from '@fortawesome/free-solid-svg-icons';
import { PageHeader } from '../../components';
import { useSettings } from '../../context/SettingsContext';

export default function CustomMenuPage() {
  const location = useLocation();
  const { flatMenus } = useSettings();

  const currentMenu = flatMenus.find((m) => m.route === location.pathname);

  return (
    <div>
      <PageHeader
        title={currentMenu?.label || 'Custom Menu Page'}
        breadcrumb={[currentMenu?.parent || 'Custom', currentMenu?.label || location.pathname]}
      />
      <div className="card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
          <FontAwesomeIcon icon={faBarsStaggered} style={{ color: 'var(--primary)', fontSize: 18 }} />
          <h3 style={{ margin: 0 }}>{currentMenu?.label || 'Custom Module'}</h3>
        </div>
        <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
          Route: <code>{location.pathname}</code> — Created from Settings &rarr; Menu Create.
        </p>
        <Link to="/settings/menus" className="btn btn-outline btn-sm">
          Manage Menus
        </Link>
      </div>
    </div>
  );
}
