import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUserLock,
  faShieldHalved,
  faUsers,
  faRotateLeft,
  faCheckDouble,
  faFloppyDisk,
} from '@fortawesome/free-solid-svg-icons';
import { PageHeader } from '../../components';
import { resolveMenuIcon } from '../../config/menuConfig';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';

const ROLES = ['OWNER', 'MANAGER', 'STAFF'];

export default function SettingsPermissionsPage() {
  const toast = useToast();
  const {
    menus,
    permissions,
    saveRolePermissions,
    saveUserPermissions,
    clearUserPermissions,
  } = useSettings();

  const [mode, setMode] = useState('user'); // 'user' | 'role'
  const [selectedRole, setSelectedRole] = useState('STAFF');
  const [selectedUserId, setSelectedUserId] = useState('');
  const [draftAccess, setDraftAccess] = useState({});

  const { data: users = [] } = useQuery({
    queryKey: ['erpUsers'],
    queryFn: async () => {
      const data = (await api.get('/users')).data;
      return Array.isArray(data) ? data : [];
    },
  });

  const activeUser = useMemo(
    () => users.find((u) => u.id === selectedUserId) || users[0] || null,
    [users, selectedUserId]
  );

  useEffect(() => {
    if (!selectedUserId && users.length > 0) {
      setSelectedUserId(users[0].id);
    }
  }, [users, selectedUserId]);

  const hasCustomUserOverride = Boolean(activeUser && permissions.users?.[activeUser.id]);

  useEffect(() => {
    if (mode === 'role') {
      setDraftAccess({ ...(permissions.roles?.[selectedRole] || {}) });
    } else if (activeUser) {
      const roleBase = permissions.roles?.[activeUser.role] || permissions.roles?.STAFF || {};
      const userOverride = permissions.users?.[activeUser.id];
      setDraftAccess(userOverride ? { ...roleBase, ...userOverride } : { ...roleBase });
    } else {
      setDraftAccess({});
    }
  }, [mode, selectedRole, activeUser, permissions]);

  const toggleMainMenu = (main) => {
    const subs = main.submenus || [];
    setDraftAccess((prev) => {
      if (subs.length === 0) {
        return { ...prev, [main.id]: !prev[main.id] };
      }
      const allChecked = subs.every((s) => Boolean(prev[s.id]));
      const nextVal = !allChecked;
      const next = { ...prev, [main.id]: nextVal };
      subs.forEach((s) => {
        next[s.id] = nextVal;
      });
      return next;
    });
  };

  const toggleSubmenu = (main, sub) => {
    const subs = main.submenus || [];
    setDraftAccess((prev) => {
      const next = { ...prev, [sub.id]: !prev[sub.id] };
      next[main.id] = subs.some((s) => Boolean(next[s.id]));
      return next;
    });
  };

  const setAllMenus = (enabled) => {
    const next = {};
    menus.forEach((m) => {
      next[m.id] = enabled;
      (m.submenus || []).forEach((s) => {
        next[s.id] = enabled;
      });
    });
    setDraftAccess(next);
  };

  const handleSave = async () => {
    try {
      if (mode === 'role') {
        await saveRolePermissions(selectedRole, draftAccess);
        toast.success(`Saved menu permissions for role ${selectedRole}`);
        return;
      }
      if (!activeUser) {
        toast.error('No user selected');
        return;
      }
      await saveUserPermissions(activeUser.id, draftAccess);
      toast.success(`Saved menu permissions for ${activeUser.name}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save permissions');
    }
  };

  const handleResetUserToRole = async () => {
    if (!activeUser) return;
    try {
      await clearUserPermissions(activeUser.id);
      toast.success(`${activeUser.name} reset to ${activeUser.role} role defaults`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to reset user permissions');
    }
  };

  return (
    <div>
      <PageHeader
        title="Settings — User Permission"
        breadcrumb={[{ label: 'Settings', path: '/settings/permissions' }, 'User Permission']}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className={`btn ${mode === 'user' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setMode('user')}
            >
              <FontAwesomeIcon icon={faUsers} />
              <span>By Staff User</span>
            </button>
            <button
              type="button"
              className={`btn ${mode === 'role' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setMode('role')}
            >
              <FontAwesomeIcon icon={faShieldHalved} />
              <span>By Role</span>
            </button>
          </div>
        }
      />

      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <FontAwesomeIcon icon={faUserLock} style={{ color: 'var(--primary)' }} />
            {mode === 'user' ? (
              <>
                <strong>Select Staff User:</strong>
                <select
                  className="form-control"
                  style={{ width: 260 }}
                  value={activeUser?.id || ''}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                >
                  {users.length === 0 ? (
                    <option value="">No users loaded</option>
                  ) : (
                    users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role})
                      </option>
                    ))
                  )}
                </select>
                {activeUser && (
                  <span className={`badge ${hasCustomUserOverride ? 'badge-warning' : 'badge-info'}`}>
                    {hasCustomUserOverride ? 'Custom Assigned' : `Inherits ${activeUser.role}`}
                  </span>
                )}
              </>
            ) : (
              <>
                <strong>Select Role:</strong>
                <select
                  className="form-control"
                  style={{ width: 220 }}
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setAllMenus(true)}
            >
              <FontAwesomeIcon icon={faCheckDouble} />
              <span>Select All</span>
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setAllMenus(false)}
            >
              Clear All
            </button>
            {mode === 'user' && hasCustomUserOverride && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleResetUserToRole}
              >
                <FontAwesomeIcon icon={faRotateLeft} />
                <span>Reset to Role</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleSave}
              disabled={mode === 'user' && !activeUser}
            >
              <FontAwesomeIcon icon={faFloppyDisk} />
              <span>Save Permissions</span>
            </button>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Menu / Submenu</th>
                <th>Route Path</th>
                <th style={{ textAlign: 'center', width: 140 }}>Assign Menu</th>
              </tr>
            </thead>
            <tbody>
              {menus.map((main) => (
                <MenuPermissionGroup
                  key={main.id}
                  main={main}
                  draftAccess={draftAccess}
                  onToggleMain={() => toggleMainMenu(main)}
                  onToggleSub={(sub) => toggleSubmenu(main, sub)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MenuPermissionGroup({ main, draftAccess, onToggleMain, onToggleSub }) {
  const subs = main.submenus || [];
  const mainCheckboxRef = useRef(null);

  const assignedSubCount = subs.filter((s) => Boolean(draftAccess[s.id])).length;
  const isMainChecked =
    subs.length > 0 ? assignedSubCount === subs.length : Boolean(draftAccess[main.id]);
  const isIndeterminate = subs.length > 0 && assignedSubCount > 0 && assignedSubCount < subs.length;

  useEffect(() => {
    if (mainCheckboxRef.current) {
      mainCheckboxRef.current.indeterminate = isIndeterminate;
    }
  }, [isIndeterminate]);

  return (
    <>
      <tr
        style={{
          background: 'var(--table-stripe)',
          borderLeft: '3px solid var(--primary)',
        }}
      >
        <td>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FontAwesomeIcon
              icon={resolveMenuIcon(main)}
              style={{ color: 'var(--primary)', width: 16 }}
            />
            <span style={{ fontWeight: 700, fontSize: 14 }}>{main.label}</span>
            {subs.length > 0 && (
              <span className="badge badge-info" style={{ fontSize: 11 }}>
                {assignedSubCount}/{subs.length} Assigned
              </span>
            )}
          </div>
        </td>
        <td>
          {main.route ? (
            <code style={{ fontSize: 12, color: 'var(--text-muted)' }}>{main.route}</code>
          ) : (
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Main Menu</span>
          )}
        </td>
        <td style={{ textAlign: 'center' }}>
          <input
            ref={mainCheckboxRef}
            type="checkbox"
            checked={isMainChecked}
            onChange={onToggleMain}
            style={{ width: 18, height: 18, accentColor: 'var(--primary)', cursor: 'pointer' }}
          />
        </td>
      </tr>

      {subs.map((sub) => (
        <tr key={sub.id} style={{ background: 'var(--card-bg)' }}>
          <td style={{ paddingLeft: 38 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>↳</span>
              <FontAwesomeIcon
                icon={resolveMenuIcon(sub)}
                style={{ color: 'var(--text-muted)', width: 14 }}
              />
              <span style={{ fontWeight: 500 }}>{sub.label}</span>
            </div>
          </td>
          <td>
            <code style={{ fontSize: 12, color: 'var(--text-muted)' }}>{sub.route || '—'}</code>
          </td>
          <td style={{ textAlign: 'center' }}>
            <input
              type="checkbox"
              checked={Boolean(draftAccess[sub.id])}
              onChange={() => onToggleSub(sub)}
              style={{ width: 17, height: 17, accentColor: 'var(--primary)', cursor: 'pointer' }}
            />
          </td>
        </tr>
      ))}
    </>
  );
}
