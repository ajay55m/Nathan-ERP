import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';
import { menuConfig, normalizeIconKey, resolveMenuIcon } from '../config/menuConfig';

const PROTECTED_MENU_IDS = new Set([
  'settings',
  'settings-masters',
  'settings-menus',
  'settings-users',
  'settings-permissions',
  'settings-shop',
]);

function hydrateMenus(rawItems) {
  return (rawItems || []).map((m) => ({
    ...m,
    icon: resolveMenuIcon(m),
    submenus: m.submenus
      ? m.submenus.map((s) => ({
          ...s,
          icon: resolveMenuIcon(s),
        }))
      : undefined,
  }));
}

function buildDefaultRolePermissions(menus) {
  const roles = { OWNER: {}, MANAGER: {}, STAFF: {} };
  menus.forEach((m) => {
    roles.OWNER[m.id] = true;
    roles.MANAGER[m.id] = m.id !== 'settings';
    roles.STAFF[m.id] = true;
    (m.submenus || []).forEach((s) => {
      roles.OWNER[s.id] = true;
      roles.MANAGER[s.id] = m.id !== 'settings';
      roles.STAFF[s.id] = true;
    });
  });
  return roles;
}

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [menus, setMenus] = useState(() => hydrateMenus(menuConfig));
  const [myPermissions, setMyPermissions] = useState({});
  const [permissions, setPermissions] = useState(() => ({
    roles: buildDefaultRolePermissions(menuConfig),
    users: {},
  }));
  const [loading, setLoading] = useState(false);

  const refreshSettings = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await api.get('/settings/bootstrap');
      const data = res.data || {};
      if (Array.isArray(data.menus)) {
        setMenus(hydrateMenus(data.menus));
      }
      if (data.myPermissions && typeof data.myPermissions === 'object') {
        setMyPermissions(data.myPermissions);
      }
      if (data.permissions && typeof data.permissions === 'object') {
        setPermissions({
          roles: data.permissions.roles || buildDefaultRolePermissions(data.menus || menuConfig),
          users: data.permissions.users || {},
        });
      }
    } catch {
      // keep fallback menus if server is unreachable
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const addMenu = async ({ menuType = 'submenu', parentId, label, route, iconKey = 'faList' }) => {
    const res = await api.post('/settings/menus', {
      menuType,
      parentId,
      label: label.trim(),
      route: route?.trim() || '',
      iconKey: normalizeIconKey(iconKey),
    });
    const nextMenus = hydrateMenus(res.data);
    setMenus(nextMenus);
    await refreshSettings();
    return nextMenus;
  };

  const updateMenu = async ({ id, label, route, iconKey, hidden }) => {
    const res = await api.patch(`/settings/menus/${id}`, {
      ...(label !== undefined ? { label: label.trim() } : {}),
      ...(route !== undefined ? { route: route.trim() } : {}),
      ...(iconKey !== undefined ? { iconKey: normalizeIconKey(iconKey) } : {}),
      ...(hidden !== undefined ? { hidden: Boolean(hidden) } : {}),
    });
    const nextMenus = hydrateMenus(res.data);
    setMenus(nextMenus);
    return nextMenus;
  };

  const deleteMenu = async (id) => {
    if (PROTECTED_MENU_IDS.has(id)) return menus;
    const res = await api.delete(`/settings/menus/${id}`);
    const nextMenus = hydrateMenus(res.data);
    setMenus(nextMenus);
    await refreshSettings();
    return nextMenus;
  };

  const resetMenus = async () => {
    const res = await api.post('/settings/menus/reset');
    const nextMenus = hydrateMenus(res.data);
    setMenus(nextMenus);
    await refreshSettings();
    return nextMenus;
  };

  const saveRolePermissions = async (roleName, accessMap) => {
    const res = await api.put(`/settings/permissions/role/${roleName}`, {
      permissions: accessMap,
    });
    if (res.data) {
      setPermissions(res.data);
      if (user?.role === roleName) {
        const userOverride = res.data.users?.[user.id] || {};
        setMyPermissions({ ...(res.data.roles?.[roleName] || {}), ...userOverride });
      }
    }
    return res.data;
  };

  const saveUserPermissions = async (userId, accessMap) => {
    const res = await api.put(`/settings/permissions/user/${userId}`, {
      permissions: accessMap,
    });
    if (res.data) {
      setPermissions(res.data);
      if (user?.id === userId) {
        const roleBase = res.data.roles?.[user.role] || {};
        setMyPermissions({ ...roleBase, ...(res.data.users?.[userId] || {}) });
      }
    }
    return res.data;
  };

  const clearUserPermissions = async (userId) => {
    const res = await api.delete(`/settings/permissions/user/${userId}`);
    if (res.data) {
      setPermissions(res.data);
      if (user?.id === userId) {
        setMyPermissions(res.data.roles?.[user.role] || {});
      }
    }
    return res.data;
  };

  const getEffectivePermissions = useCallback(
    (targetUser) => {
      if (targetUser?.id && targetUser.id === user?.id && Object.keys(myPermissions).length > 0) {
        return myPermissions;
      }
      const roleName = targetUser?.role || 'OWNER';
      const rolePerms = permissions.roles?.[roleName] || {};
      if (targetUser?.id && permissions.users?.[targetUser.id]) {
        return { ...rolePerms, ...permissions.users[targetUser.id] };
      }
      return rolePerms;
    },
    [myPermissions, permissions, user]
  );

  const flatMenus = useMemo(
    () =>
      menus
        .filter((m) => !m.hidden)
        .flatMap((m) =>
          m.submenus && m.submenus.length > 0
            ? m.submenus.filter((s) => !s.hidden).map((s) => ({ ...s, parent: m.label }))
            : m.route
            ? [{ ...m, parent: 'Main' }]
            : []
        ),
    [menus]
  );

  return (
    <SettingsContext.Provider
      value={{
        menus,
        flatMenus,
        loading,
        protectedMenuIds: PROTECTED_MENU_IDS,
        permissions,
        refreshSettings,
        addMenu,
        updateMenu,
        deleteMenu,
        resetMenus,
        saveRolePermissions,
        saveUserPermissions,
        clearUserPermissions,
        getEffectivePermissions,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
