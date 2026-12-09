import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faRotateLeft,
  faPenToSquare,
  faTrash,
  faMagnifyingGlass,
  faInbox,
} from '@fortawesome/free-solid-svg-icons';
import {
  PageHeader,
  Modal,
  ConfirmDialog,
  FormInput,
  FormSelect,
} from '../../components';
import { normalizeIconKey, resolveMenuIcon } from '../../config/menuConfig';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../context/ToastContext';

const INITIAL_FORM = {
  menuType: 'submenu',
  parentId: 'settings',
  label: '',
  route: '',
  iconKey: 'faList',
  hidden: false,
};

export default function SettingsMenusPage() {
  const toast = useToast();
  const {
    menus,
    protectedMenuIds,
    addMenu,
    updateMenu,
    deleteMenu,
    resetMenus,
  } = useSettings();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const parentOptions = useMemo(
    () => menus.map((m) => ({ value: m.id, label: m.label })),
    [menus]
  );

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return menus;

    return menus
      .map((m) => {
        const parentMatches =
          m.label.toLowerCase().includes(q) || (m.route || '').toLowerCase().includes(q);
        const matchingSubs = (m.submenus || []).filter(
          (s) => s.label.toLowerCase().includes(q) || (s.route || '').toLowerCase().includes(q)
        );
        if (parentMatches) return m;
        if (matchingSubs.length > 0) return { ...m, submenus: matchingSubs };
        return null;
      })
      .filter(Boolean);
  }, [menus, search]);

  const openAddModal = (presetParentId = null) => {
    setEditingItem(null);
    setForm({
      ...INITIAL_FORM,
      menuType: 'submenu',
      parentId: presetParentId || menus[0]?.id || 'settings',
    });
    setModalOpen(true);
  };

  const openEditModal = (item, parentId = null) => {
    const isProtected = protectedMenuIds.has(item.id);
    const hasSubmenus = Boolean(item.submenus?.length);
    setEditingItem({
      id: item.id,
      parentId,
      hasSubmenus,
      isProtected,
    });
    setForm({
      menuType: parentId ? 'submenu' : 'main',
      parentId: parentId || '',
      label: item.label,
      route: hasSubmenus ? '' : item.route || '',
      iconKey: item.iconKey || (parentId ? 'faList' : 'faFolderOpen'),
      hidden: Boolean(item.hidden),
    });
    setModalOpen(true);
  };

  const handleSaveModal = async () => {
    if (!form.label.trim()) {
      toast.error('Menu name is required');
      return;
    }

    try {
      if (editingItem) {
        await updateMenu({
          id: editingItem.id,
          parentId: editingItem.parentId,
          label: form.label,
          route: editingItem.hasSubmenus ? undefined : form.route,
          iconKey: form.iconKey,
        });
        toast.success(`Updated menu "${form.label.trim()}"`);
        setModalOpen(false);
        setEditingItem(null);
        return;
      }

      if (form.menuType === 'submenu' && !form.parentId) {
        toast.error('Please select a parent menu');
        return;
      }

      await addMenu({
        menuType: form.menuType,
        parentId: form.parentId,
        label: form.label,
        route: form.route,
        iconKey: form.iconKey,
      });
      toast.success(`Created menu "${form.label.trim()}"`);
      setModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save menu');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMenu(deleteTarget.id, deleteTarget.parentId);
      toast.success(`Removed menu "${deleteTarget.label}"`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete menu');
    }
  };

  const handleResetDefaults = async () => {
    try {
      await resetMenus();
      setResetConfirmOpen(false);
      toast.success('Menus restored to default configuration');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to reset menus');
    }
  };

  return (
    <div>
      <PageHeader
        title="Settings — Menu Create"
        breadcrumb={[{ label: 'Settings', path: '/settings/menus' }, 'Menu Create']}
        actions={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setResetConfirmOpen(true)}
            >
              <FontAwesomeIcon icon={faRotateLeft} />
              <span>Reset Defaults</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openAddModal()}
            >
              <FontAwesomeIcon icon={faPlus} />
              <span>Add New</span>
            </button>
          </>
        }
      />

      <div className="card">
        <div className="datatable-toolbar">
          <div className="datatable-search">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="search-ico" />
            <input
              type="text"
              value={search}
              placeholder="Search main menus, submenus, or routes..."
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            {filteredGroups.length} Main Menus
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Menu / Submenu</th>
                <th>Route Path</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredGroups.length === 0 ? (
                <tr>
                  <td colSpan={3}>
                    <div className="empty-state">
                      <FontAwesomeIcon icon={faInbox} style={{ fontSize: 28, marginBottom: 8, opacity: 0.45 }} />
                      <div>No matching menus found.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredGroups.map((main) => {
                  const mainProtected = protectedMenuIds.has(main.id);
                  const submenus = main.submenus || [];

                  return (
                    <FragmentGroup
                      key={main.id}
                      main={main}
                      submenus={submenus}
                      mainProtected={mainProtected}
                      protectedMenuIds={protectedMenuIds}
                      onAddSubmenu={() => openAddModal(main.id)}
                      onEditMain={() => openEditModal(main, null)}
                      onEditSub={(sub) => openEditModal(sub, main.id)}
                      onDelete={(item, parentId) => setDeleteTarget({ ...item, parentId })}
                    />
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        title={editingItem ? 'Edit Menu Item' : 'Add New Menu'}
        size="md"
        saveLabel={editingItem ? 'Save Changes' : 'Create Menu'}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveModal}
      >
        <div className="grid-form-2">
          {!editingItem && (
            <FormSelect
              label="Menu Type"
              name="menuType"
              required
              value={form.menuType}
              onChange={(e) => setForm((p) => ({ ...p, menuType: e.target.value }))}
              options={[
                { value: 'submenu', label: 'Submenu (Under Main Menu)' },
                { value: 'main', label: 'Main Menu (Top-level Heading)' },
              ]}
            />
          )}

          {!editingItem && form.menuType === 'submenu' && (
            <FormSelect
              label="Main Menu (Parent)"
              name="parentId"
              required
              value={form.parentId}
              onChange={(e) => setForm((p) => ({ ...p, parentId: e.target.value }))}
              options={parentOptions}
            />
          )}

          <FormInput
            label="Menu Title"
            name="label"
            required
            placeholder="e.g., Service Requests"
            value={form.label}
            onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
          />

          {(!editingItem || !editingItem.hasSubmenus) && (
            <FormInput
              label="Route Path (Optional)"
              name="route"
              placeholder="e.g., /custom/service-requests"
              value={form.route}
              onChange={(e) => setForm((p) => ({ ...p, route: e.target.value }))}
            />
          )}

          <FormInput
            label="Sidebar Icon (FontAwesome name)"
            name="iconKey"
            placeholder="e.g., faList, faWrench, fa-star, truck"
            value={form.iconKey}
            onChange={(e) => setForm((p) => ({ ...p, iconKey: e.target.value }))}
          />
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            marginTop: 12,
            padding: '10px 12px',
            borderRadius: 8,
            background: 'var(--table-stripe)',
            fontSize: 13,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: 'var(--text-muted)' }}>Preview:</span>
            <FontAwesomeIcon
              icon={resolveMenuIcon({ iconKey: form.iconKey })}
              style={{ color: 'var(--primary)', fontSize: 15 }}
            />
            <strong>{form.label || 'Menu Preview'}</strong>
          </div>
          <code style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            {normalizeIconKey(form.iconKey)}
          </code>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Menu"
        message={`Are you sure you want to remove "${deleteTarget?.label}" from the sidebar?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />

      <ConfirmDialog
        isOpen={resetConfirmOpen}
        title="Reset Default Menus"
        message="This will remove custom menus and restore the default ERP menu configuration."
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={handleResetDefaults}
      />
    </div>
  );
}

function FragmentGroup({
  main,
  submenus,
  mainProtected,
  protectedMenuIds,
  onAddSubmenu,
  onEditMain,
  onEditSub,
  onDelete,
}) {
  return (
    <>
      {/* Main Menu Side Heading Row */}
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
            <span className="badge badge-info" style={{ fontSize: 11 }}>
              {submenus.length > 0 ? `${submenus.length} Submenus` : 'Main Menu'}
            </span>
          </div>
        </td>
        <td>
          {main.route ? (
            <code style={{ fontSize: 12, color: 'var(--text-muted)' }}>{main.route}</code>
          ) : (
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Main Heading</span>
          )}
        </td>
        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
          <div className="table-actions">
            <button
              type="button"
              className="btn btn-sm btn-outline"
              title="Add Submenu under this heading"
              onClick={onAddSubmenu}
            >
              <FontAwesomeIcon icon={faPlus} />
              <span>Submenu</span>
            </button>
            <button
              type="button"
              className="btn-icon edit"
              title="Edit Main Menu"
              onClick={onEditMain}
            >
              <FontAwesomeIcon icon={faPenToSquare} />
            </button>
            {!mainProtected && (
              <button
                type="button"
                className="btn-icon delete"
                title="Delete Main Menu"
                onClick={() => onDelete(main, null)}
              >
                <FontAwesomeIcon icon={faTrash} />
              </button>
            )}
          </div>
        </td>
      </tr>

      {/* Submenu Rows Below Main Heading */}
      {submenus.map((sub) => {
        const subProtected = protectedMenuIds.has(sub.id);
        return (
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
            <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
              <div className="table-actions">
                <button
                  type="button"
                  className="btn-icon edit"
                  title="Edit Submenu"
                  onClick={() => onEditSub(sub)}
                >
                  <FontAwesomeIcon icon={faPenToSquare} />
                </button>
                {!subProtected && (
                  <button
                    type="button"
                    className="btn-icon delete"
                    title="Delete Submenu"
                    onClick={() => onDelete(sub, main.id)}
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                )}
              </div>
            </td>
          </tr>
        );
      })}
    </>
  );
}
