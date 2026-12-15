import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserMinus,
  UserX,
  X,
} from 'lucide-react';
import {
  EMPLOYEE_ROLES,
  ROLES,
  ROLE_LABELS,
  USER_STATUSES,
} from '../../../shared/rbac.js';
import { apiRequest } from '../api';
import { useAuth } from '../AuthContext';
import ConfirmDialog from '../components/ConfirmDialog';
import PermissionMatrix from '../components/PermissionMatrix';

function StatusBadge({ status }) {
  const styles = {
    active: 'border-[#080808] bg-[#080808] text-[#FFFFFF]',
    pending_setup: 'border-[#D4D4D4] bg-[#F5F4F0] text-[#080808]',
    inactive: 'border-[#D4D4D4] bg-[#FFFFFF] text-[#595959]',
    suspended: 'border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C]',
  };
  const labels = {
    active: 'Active',
    pending_setup: 'Pending Setup',
    inactive: 'Inactive',
    suspended: 'Suspended',
  };
  return (
    <span
      className={`inline-block border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
        styles[status] || styles.inactive
      }`}
    >
      {labels[status] || status}
    </span>
  );
}

export default function UsersPermissionsPage() {
  const { user: actor, can, isSuperAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('employees'); // 'employees' | 'roles'

  const [users, setUsers] = useState([]);
  const [roleTemplates, setRoleTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  // Filters
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Create modal/panel state
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    role: ROLES.CONTENT_MANAGER,
    status: USER_STATUSES.PENDING_SETUP,
    notes: '',
    permissions: [],
    sendInvite: true,
  });
  const [createBusy, setCreateBusy] = useState(false);
  const [createError, setCreateError] = useState('');
  const [issuedLinkInfo, setIssuedLinkInfo] = useState(null); // { title, url, emailDelivered }
  const [copiedLink, setCopiedLink] = useState(false);

  // Selected employee inspector
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailTab, setDetailTab] = useState('permissions'); // 'permissions' | 'profile' | 'activity' | 'logins' | 'sessions'
  const [detailLoading, setDetailLoading] = useState(false);

  // Edit profile state
  const [editProfile, setEditProfile] = useState({ name: '', email: '', notes: '', reauthPassword: '' });
  const [editPermissions, setEditPermissions] = useState({ role: '', permissions: [], reauthPassword: '' });
  const [savingDetail, setSavingDetail] = useState(false);
  const [detailError, setDetailError] = useState('');

  // Role template editor state
  const [editingRoleKey, setEditingRoleKey] = useState(ROLES.CONTENT_MANAGER);
  const [roleDraft, setRoleDraft] = useState({ label: '', description: '', permissions: [] });
  const [savingRole, setSavingRole] = useState(false);

  // Confirmation dialog state
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    destructive: false,
    requireReauth: false,
    busy: false,
    error: '',
    onConfirm: null,
  });

  const searchId = useId();

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [usersRes, rolesRes] = await Promise.all([
        apiRequest('/api/admin/users'),
        apiRequest('/api/admin/roles'),
      ]);
      setUsers(usersRes.users || []);
      setRoleTemplates((rolesRes.roles || []).filter((r) => EMPLOYEE_ROLES.includes(r.key)));
    } catch (err) {
      setError(err.message || 'Failed to load users and permissions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Keep roleDraft synced with editingRoleKey
  useEffect(() => {
    const tpl = roleTemplates.find((r) => r.key === editingRoleKey);
    if (tpl) {
      setRoleDraft({
        label: tpl.label,
        description: tpl.description,
        permissions: [...(tpl.permissions || [])],
      });
    }
  }, [editingRoleKey, roleTemplates]);

  const loadUserDetail = useCallback(async (id) => {
    if (!id) return;
    setDetailLoading(true);
    setDetailError('');
    try {
      const data = await apiRequest(`/api/admin/users/${id}`);
      setDetail(data);
      setEditProfile({
        name: data.user.name,
        email: data.user.email,
        notes: data.user.notes || '',
        reauthPassword: '',
      });
      setEditPermissions({
        role: data.user.role,
        permissions: [...(data.user.permissions || [])],
        reauthPassword: '',
      });
    } catch (err) {
      setDetailError(err.message || 'Unable to load user details.');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedId) {
      loadUserDetail(selectedId);
    } else {
      setDetail(null);
    }
  }, [selectedId, loadUserDetail]);

  const openCreateModal = () => {
    const defaultTpl = roleTemplates.find((r) => r.key === ROLES.CONTENT_MANAGER);
    setCreateForm({
      name: '',
      email: '',
      role: ROLES.CONTENT_MANAGER,
      status: USER_STATUSES.PENDING_SETUP,
      notes: '',
      permissions: [...(defaultTpl?.permissions || [])],
      sendInvite: true,
    });
    setCreateError('');
    setShowCreate(true);
  };

  const handleCreateRoleChange = (nextRole) => {
    const tpl = roleTemplates.find((r) => r.key === nextRole);
    setCreateForm((prev) => ({
      ...prev,
      role: nextRole,
      permissions:
        nextRole === ROLES.SUPER_ADMIN ? [] : [...(tpl?.permissions || [])],
    }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreateError('');
    setCreateBusy(true);
    try {
      const res = await apiRequest('/api/admin/users', {
        method: 'POST',
        body: createForm,
      });
      setShowCreate(false);
      setIssuedLinkInfo({
        title: `Invitation Setup Link for ${res.user.name}`,
        url: res.setupUrl,
        emailDelivered: res.emailDelivered,
      });
      setBanner(`Employee account created for ${res.user.email}.`);
      await loadData();
      setSelectedId(res.user.id);
    } catch (err) {
      setCreateError(err.message || 'Failed to create employee.');
    } finally {
      setCreateBusy(false);
    }
  };

  const handleSavePermissions = async (e) => {
    e.preventDefault();
    if (!detail?.user) return;
    setDetailError('');
    setSavingDetail(true);
    try {
      await apiRequest(`/api/admin/users/${detail.user.id}/permissions`, {
        method: 'PUT',
        body: {
          role: editPermissions.role,
          permissions: editPermissions.permissions,
          reauthPassword: editPermissions.reauthPassword || undefined,
        },
      });
      setBanner(`Updated role and permissions for ${detail.user.name}. Changes are active immediately.`);
      setEditPermissions((p) => ({ ...p, reauthPassword: '' }));
      await Promise.all([loadData(), loadUserDetail(detail.user.id)]);
    } catch (err) {
      setDetailError(err.message || 'Failed to update permissions.');
    } finally {
      setSavingDetail(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!detail?.user) return;
    setDetailError('');
    setSavingDetail(true);
    try {
      await apiRequest(`/api/admin/users/${detail.user.id}`, {
        method: 'PATCH',
        body: {
          name: editProfile.name,
          email: editProfile.email,
          notes: editProfile.notes,
          reauthPassword: editProfile.reauthPassword || undefined,
        },
      });
      setBanner(`Updated profile details for ${editProfile.name}.`);
      setEditProfile((p) => ({ ...p, reauthPassword: '' }));
      await Promise.all([loadData(), loadUserDetail(detail.user.id)]);
    } catch (err) {
      setDetailError(err.message || 'Failed to update employee profile.');
    } finally {
      setSavingDetail(false);
    }
  };

  const requestStatusChange = (targetUser, nextStatus) => {
    const verb =
      nextStatus === USER_STATUSES.ACTIVE
        ? 'Activate'
        : nextStatus === USER_STATUSES.SUSPENDED
          ? 'Suspend'
          : 'Deactivate';
    setConfirmState({
      open: true,
      title: `${verb} ${targetUser.name}?`,
      message:
        nextStatus === USER_STATUSES.ACTIVE
          ? `Restore dashboard access for ${targetUser.email} with their assigned permissions.`
          : `${verb} ${targetUser.email}? All active sessions will be revoked immediately and login will be blocked.`,
      confirmLabel: verb,
      destructive: nextStatus !== USER_STATUSES.ACTIVE,
      requireReauth: false,
      busy: false,
      error: '',
      onConfirm: async () => {
        setConfirmState((s) => ({ ...s, busy: true, error: '' }));
        try {
          await apiRequest(`/api/admin/users/${targetUser.id}/status`, {
            method: 'PATCH',
            body: { status: nextStatus },
          });
          setConfirmState((s) => ({ ...s, open: false, busy: false }));
          setBanner(`${targetUser.name} is now ${nextStatus}.`);
          await Promise.all([loadData(), loadUserDetail(targetUser.id)]);
        } catch (err) {
          setConfirmState((s) => ({ ...s, busy: false, error: err.message }));
        }
      },
    });
  };

  const requestDeleteUser = (targetUser) => {
    setConfirmState({
      open: true,
      title: `Delete ${targetUser.name}?`,
      message: `This permanently deletes ${targetUser.email} and revokes all sessions and tokens. Audit history is preserved. This action cannot be undone.`,
      confirmLabel: 'Delete Account',
      destructive: true,
      requireReauth: true,
      busy: false,
      error: '',
      onConfirm: async (reauthPassword) => {
        setConfirmState((s) => ({ ...s, busy: true, error: '' }));
        try {
          await apiRequest(`/api/admin/users/${targetUser.id}`, {
            method: 'DELETE',
            body: { reauthPassword },
          });
          setConfirmState((s) => ({ ...s, open: false, busy: false }));
          setSelectedId(null);
          setDetail(null);
          setBanner(`Deleted account ${targetUser.email}.`);
          await loadData();
        } catch (err) {
          setConfirmState((s) => ({ ...s, busy: false, error: err.message }));
        }
      },
    });
  };

  const handleResetPassword = async (targetUser) => {
    setConfirmState({
      open: true,
      title: `Reset Password for ${targetUser.name}?`,
      message: `This will invalidate all active sessions for ${targetUser.email} and issue a secure one-time password reset link.`,
      confirmLabel: 'Generate Reset Link',
      destructive: false,
      requireReauth: false,
      busy: false,
      error: '',
      onConfirm: async () => {
        setConfirmState((s) => ({ ...s, busy: true, error: '' }));
        try {
          const res = await apiRequest(`/api/admin/users/${targetUser.id}/reset-password`, {
            method: 'POST',
            body: {},
          });
          setConfirmState((s) => ({ ...s, open: false, busy: false }));
          setIssuedLinkInfo({
            title: `Password Reset Link for ${targetUser.name}`,
            url: res.resetUrl,
            emailDelivered: res.emailDelivered,
          });
          await loadUserDetail(targetUser.id);
        } catch (err) {
          setConfirmState((s) => ({ ...s, busy: false, error: err.message }));
        }
      },
    });
  };

  const handleRevokeSession = async (userId, sessionId = null) => {
    try {
      await apiRequest(`/api/admin/users/${userId}/sessions/revoke`, {
        method: 'POST',
        body: sessionId ? { sessionId } : { all: true },
      });
      setBanner(sessionId ? 'Session revoked.' : 'All user sessions revoked.');
      await Promise.all([loadData(), loadUserDetail(userId)]);
    } catch (err) {
      setDetailError(err.message);
    }
  };

  const handleSaveRoleTemplate = async (e) => {
    e.preventDefault();
    setSavingRole(true);
    setError('');
    try {
      await apiRequest(`/api/admin/roles/${editingRoleKey}`, {
        method: 'PUT',
        body: roleDraft,
      });
      setBanner(`Updated role template: ${roleDraft.label || editingRoleKey}.`);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingRole(false);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      }
      return true;
    });
  }, [users, roleFilter, statusFilter, query]);

  const emailChanged =
    detail?.user && editProfile.email.trim().toLowerCase() !== detail.user.email.toLowerCase();
  const involvesSuperAdminChange =
    detail?.user &&
    (detail.user.role === ROLES.SUPER_ADMIN ||
      editPermissions.role === ROLES.SUPER_ADMIN ||
      editPermissions.permissions.includes('security.manage_admins'));

  return (
    <div className="space-y-6">
      <header className="border-b border-[#E5E5E5] pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#595959]">
            RBAC Governance
          </p>
          <h1 className="mt-2 font-editorial text-3xl tracking-tight">Users &amp; Permissions</h1>
          <p className="mt-1 text-sm text-[#595959]">
            Manage employee accounts, role templates, individual permissions, sessions, and activity.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex min-h-[42px] items-center gap-2 border border-[#D4D4D4] bg-[#FFFFFF] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] hover:border-[#080808]"
          >
            <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
          {can('users.create') && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex min-h-[42px] items-center gap-2 bg-[#080808] px-5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF] hover:bg-[#262626]"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              <span>Create Employee</span>
            </button>
          )}
        </div>
      </header>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#E5E5E5]">
        <button
          type="button"
          onClick={() => setActiveTab('employees')}
          className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] border-b-2 ${
            activeTab === 'employees'
              ? 'border-[#080808] text-[#080808]'
              : 'border-transparent text-[#595959] hover:text-[#080808]'
          }`}
        >
          Employees &amp; Accounts ({users.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('roles')}
          className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] border-b-2 ${
            activeTab === 'roles'
              ? 'border-[#080808] text-[#080808]'
              : 'border-transparent text-[#595959] hover:text-[#080808]'
          }`}
        >
          Editable Role Templates ({roleTemplates.length})
        </button>
      </div>

      {banner && (
        <div role="status" className="flex items-center justify-between border border-[#080808] bg-[#FFFFFF] px-4 py-3 text-xs">
          <span>{banner}</span>
          <button type="button" onClick={() => setBanner('')} aria-label="Dismiss message">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#B91C1C]">
          {error}
        </div>
      )}

      {issuedLinkInfo && (
        <div className="border border-[#080808] bg-[#FFFFFF] p-5 space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em]">
                {issuedLinkInfo.title}
              </p>
              <p className="mt-1 text-xs text-[#595959]">
                {issuedLinkInfo.emailDelivered
                  ? 'Email notification sent. You can also share this one-time link securely:'
                  : 'Email delivery is not configured in environment variables. Copy and send this secure one-time link privately (shown once):'}
              </p>
            </div>
            <button type="button" onClick={() => setIssuedLinkInfo(null)} aria-label="Dismiss link">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              readOnly
              value={issuedLinkInfo.url}
              className="flex-1 border border-[#D4D4D4] bg-[#F5F4F0] px-3 py-2 font-mono text-xs"
            />
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(issuedLinkInfo.url);
                setCopiedLink(true);
                setTimeout(() => setCopiedLink(false), 2000);
              }}
              className="inline-flex items-center justify-center gap-1.5 bg-[#080808] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF]"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'employees' ? (
        <div className="space-y-6">
          {/* Search & Filters */}
          <search>
            <div className="grid grid-cols-1 gap-3 border border-[#E5E5E5] bg-[#FFFFFF] p-4 sm:grid-cols-3">
              <div className="relative">
                <label htmlFor={searchId} className="visually-hidden">
                  Search employees
                </label>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]"
                />
                <input
                  id={searchId}
                  type="search"
                  placeholder="Search by name or email..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full border border-[#D4D4D4] bg-[#FFFFFF] py-2 pl-9 pr-3 text-sm"
                />
              </div>

              <select
                aria-label="Filter by role"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-sm"
              >
                <option value="all">All Roles</option>
                {Object.entries(ROLE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-sm"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="pending_setup">Pending Setup</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </search>

          {/* Employee Directory Table */}
          <div className="border border-[#E5E5E5] bg-[#FFFFFF]">
            <div
              tabIndex={0}
              role="region"
              aria-label="Employee accounts directory"
              className="bb-table-wrap bb-responsive-table"
            >
              <table>
                <thead className="bg-[#FAF9F7] text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-[#595959]">
                  <tr>
                    <th className="border-b border-[#E5E5E5] px-4 py-3">Employee</th>
                    <th className="border-b border-[#E5E5E5] px-4 py-3">Role</th>
                    <th className="border-b border-[#E5E5E5] px-4 py-3">Permissions</th>
                    <th className="border-b border-[#E5E5E5] px-4 py-3">Status</th>
                    <th className="border-b border-[#E5E5E5] px-4 py-3">Sessions</th>
                    <th className="border-b border-[#E5E5E5] px-4 py-3 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0F0] text-sm">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-xs text-[#595959]">
                        Loading accounts...
                      </td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-xs text-[#595959]">
                        No matching employee accounts found.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => {
                      const selected = selectedId === u.id;
                      return (
                        <tr
                          key={u.id}
                          className={selected ? 'bg-[#F5F4F0]' : 'hover:bg-[#FAF9F7]'}
                        >
                          <th scope="row" className="px-4 py-3.5 text-left font-normal">
                            <div className="font-medium text-[#080808]">{u.name}</div>
                            <div className="text-xs text-[#595959]">{u.email}</div>
                          </th>
                          <td data-label="Role" className="px-4 py-3.5 text-xs font-medium">
                            {ROLE_LABELS[u.role] || u.role}
                          </td>
                          <td data-label="Permissions" className="px-4 py-3.5 text-xs text-[#595959]">
                            {u.role === ROLES.SUPER_ADMIN
                              ? 'Unrestricted (All)'
                              : `${u.effectivePermissions?.length || 0} active`}
                          </td>
                          <td data-label="Status" className="px-4 py-3.5">
                            <StatusBadge status={u.status} />
                          </td>
                          <td data-label="Sessions" className="px-4 py-3.5 text-xs text-[#595959]">
                            {u.activeSessionCount || 0} active
                          </td>
                          <td data-label="Manage" className="px-4 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedId(selected ? null : u.id)}
                              className="border border-[#080808] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] hover:bg-[#080808] hover:text-[#FFFFFF]"
                            >
                              {selected ? 'Close' : 'Inspect & Edit'}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Selected Employee Inspector */}
          {selectedId && (
            <section className="border border-[#080808] bg-[#FFFFFF] p-6 space-y-6">
              {detailLoading || !detail ? (
                <p className="text-xs uppercase tracking-[0.16em] text-[#595959]">
                  Loading employee profile...
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E5E5] pb-5">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h2 className="font-editorial text-2xl">{detail.user.name}</h2>
                        <StatusBadge status={detail.user.status} />
                        {isSuperAdmin && detail.user.role === ROLES.SUPER_ADMIN && detail.user.mfaEnabled && (
                          <span className="border border-[#080808] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]">
                            MFA Active
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#595959]">
                        {detail.user.email} &middot; {ROLE_LABELS[detail.user.role]} &middot; Last login:{' '}
                        {detail.user.lastLoginAt
                          ? new Date(detail.user.lastLoginAt).toLocaleString()
                          : 'Never'}
                      </p>
                    </div>

                    {/* Quick Account Lifecycle Controls */}
                    <div className="flex flex-wrap gap-2">
                      {can('users.edit') &&
                        (detail.user.role !== ROLES.SUPER_ADMIN || isSuperAdmin) && (
                          <button
                            type="button"
                            onClick={() => handleResetPassword(detail.user)}
                            className="inline-flex items-center gap-1.5 border border-[#D4D4D4] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] hover:border-[#080808]"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            <span>Reset Password</span>
                          </button>
                        )}

                      {can('users.deactivate') &&
                        detail.user.id !== actor?.id &&
                        (detail.user.role !== ROLES.SUPER_ADMIN || isSuperAdmin) && (
                          <>
                            {detail.user.status !== USER_STATUSES.ACTIVE && (
                              <button
                                type="button"
                                onClick={() => requestStatusChange(detail.user, USER_STATUSES.ACTIVE)}
                                className="inline-flex items-center gap-1.5 border border-[#080808] bg-[#080808] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF]"
                              >
                                <UserCheck className="h-3.5 w-3.5" />
                                <span>Activate</span>
                              </button>
                            )}
                            {detail.user.status === USER_STATUSES.ACTIVE && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    requestStatusChange(detail.user, USER_STATUSES.INACTIVE)
                                  }
                                  className="inline-flex items-center gap-1.5 border border-[#D4D4D4] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] hover:border-[#080808]"
                                >
                                  <UserMinus className="h-3.5 w-3.5" />
                                  <span>Deactivate</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    requestStatusChange(detail.user, USER_STATUSES.SUSPENDED)
                                  }
                                  className="inline-flex items-center gap-1.5 border border-[#B91C1C] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#B91C1C] hover:bg-[#B91C1C] hover:text-[#FFFFFF]"
                                >
                                  <UserX className="h-3.5 w-3.5" />
                                  <span>Suspend</span>
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => requestDeleteUser(detail.user)}
                              className="inline-flex items-center gap-1.5 border border-[#B91C1C] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#B91C1C] hover:bg-[#B91C1C] hover:text-[#FFFFFF]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          </>
                        )}
                    </div>
                  </div>

                  {detailError && (
                    <div role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                      {detailError}
                    </div>
                  )}

                  {/* Inspector Sub-tabs */}
                  <div className="flex flex-wrap gap-2 border-b border-[#E5E5E5]">
                    {[
                      { id: 'permissions', label: 'Role & Permissions' },
                      { id: 'profile', label: 'Details & Email' },
                      { id: 'activity', label: `Activity (${detail.activity?.length || 0})` },
                      { id: 'logins', label: `Login History (${detail.loginHistory?.length || 0})` },
                      { id: 'sessions', label: `Sessions (${detail.sessions?.length || 0})` },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setDetailTab(t.id)}
                        className={`px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] border-b-2 ${
                          detailTab === t.id
                            ? 'border-[#080808] text-[#080808]'
                            : 'border-transparent text-[#595959] hover:text-[#080808]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {detailTab === 'permissions' && (
                    <form onSubmit={handleSavePermissions} className="space-y-5">
                      {detail.user.id === actor?.id && (
                        <div className="border border-[#D4D4D4] bg-[#F5F4F0] p-3 text-xs text-[#080808]">
                          Security safeguard: You cannot modify your own role or permissions.
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                            Assigned Role
                          </label>
                          <select
                            disabled={
                              !can('users.manage_permissions') ||
                              detail.user.id === actor?.id ||
                              (detail.user.role === ROLES.SUPER_ADMIN && !isSuperAdmin)
                            }
                            value={editPermissions.role}
                            onChange={(e) => {
                              const nextRole = e.target.value;
                              const tpl = roleTemplates.find((r) => r.key === nextRole);
                              setEditPermissions((prev) => ({
                                ...prev,
                                role: nextRole,
                                permissions:
                                  nextRole === ROLES.SUPER_ADMIN
                                    ? []
                                    : tpl
                                      ? [...tpl.permissions]
                                      : prev.permissions,
                              }));
                            }}
                            className="mt-1.5 w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-sm"
                          >
                            {detail.user.role === ROLES.SUPER_ADMIN && <option value={ROLES.SUPER_ADMIN}>Super Admin</option>}
                            {EMPLOYEE_ROLES.map((r) => (
                              <option key={r} value={r}>
                                {ROLE_LABELS[r]}
                              </option>
                            ))}
                          </select>
                        </div>

                        {editPermissions.role !== ROLES.SUPER_ADMIN && (
                          <div className="flex items-end">
                            <button
                              type="button"
                              disabled={!can('users.manage_permissions') || detail.user.id === actor?.id}
                              onClick={() => {
                                const tpl = roleTemplates.find((r) => r.key === editPermissions.role);
                                if (tpl) {
                                  setEditPermissions((prev) => ({
                                    ...prev,
                                    permissions: [...tpl.permissions],
                                  }));
                                }
                              }}
                              className="min-h-[40px] border border-[#D4D4D4] px-3 py-2 text-xs font-medium uppercase tracking-[0.14em] hover:border-[#080808] disabled:opacity-50"
                            >
                              Reset to Role Template Defaults
                            </button>
                          </div>
                        )}
                      </div>

                      {editPermissions.role === ROLES.SUPER_ADMIN ? (
                        <div className="border border-[#080808] bg-[#F5F4F0] p-4 text-xs leading-relaxed">
                          <strong className="uppercase tracking-[0.14em]">
                            Super Admin Unrestricted Authority:
                          </strong>{' '}
                          This role automatically holds all 45 permissions across every dashboard module.
                        </div>
                      ) : (
                        <PermissionMatrix
                          selectedPermissions={editPermissions.permissions}
                          onChange={(perms) =>
                            setEditPermissions((prev) => ({ ...prev, permissions: perms }))
                          }
                          disabled={
                            !can('users.manage_permissions') ||
                            detail.user.id === actor?.id ||
                            (detail.user.role === ROLES.SUPER_ADMIN && !isSuperAdmin)
                          }
                          allowManageAdmins={isSuperAdmin}
                        />
                      )}

                      {involvesSuperAdminChange && detail.user.id !== actor?.id && (
                        <div>
                          <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                            Reauthenticate Current Password (Required for Super Admin Privilege Changes)
                          </label>
                          <input
                            type="password"
                            autoComplete="current-password"
                            value={editPermissions.reauthPassword}
                            onChange={(e) =>
                              setEditPermissions((p) => ({ ...p, reauthPassword: e.target.value }))
                            }
                            className="mt-1.5 w-full max-w-sm border border-[#D4D4D4] px-3 py-2 text-sm"
                          />
                        </div>
                      )}

                      {can('users.manage_permissions') && detail.user.id !== actor?.id && (
                        <button
                          type="submit"
                          disabled={savingDetail}
                          className="min-h-[44px] bg-[#080808] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] hover:bg-[#262626] disabled:opacity-50"
                        >
                          {savingDetail ? 'Saving...' : 'Save Role & Permissions'}
                        </button>
                      )}
                    </form>
                  )}

                  {detailTab === 'profile' && (
                    <form onSubmit={handleSaveProfile} className="space-y-4 max-w-xl">
                      <div>
                        <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          disabled={!can('users.edit')}
                          value={editProfile.name}
                          onChange={(e) => setEditProfile((p) => ({ ...p, name: e.target.value }))}
                          className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          disabled={!can('users.edit')}
                          value={editProfile.email}
                          onChange={(e) => setEditProfile((p) => ({ ...p, email: e.target.value }))}
                          className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                        />
                      </div>

                      {emailChanged && (
                        <div className="border border-[#080808] bg-[#F5F4F0] p-4 space-y-2">
                          <label className="block text-xs font-semibold uppercase tracking-[0.14em]">
                            Confirm Your Password to Change Email Address
                          </label>
                          <input
                            type="password"
                            required
                            autoComplete="current-password"
                            value={editProfile.reauthPassword}
                            onChange={(e) =>
                              setEditProfile((p) => ({ ...p, reauthPassword: e.target.value }))
                            }
                            className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-sm"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                          Internal Notes
                        </label>
                        <textarea
                          rows={3}
                          disabled={!can('users.edit')}
                          value={editProfile.notes}
                          onChange={(e) => setEditProfile((p) => ({ ...p, notes: e.target.value }))}
                          className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                        />
                      </div>

                      {can('users.edit') && (
                        <button
                          type="submit"
                          disabled={savingDetail}
                          className="min-h-[44px] bg-[#080808] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF]"
                        >
                          {savingDetail ? 'Saving...' : 'Save Details'}
                        </button>
                      )}
                    </form>
                  )}

                  {detailTab === 'activity' && (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {detail.activity.length === 0 ? (
                        <p className="text-xs text-[#595959]">No recorded activity for this user.</p>
                      ) : (
                        detail.activity.map((a) => (
                          <div key={a.id} className="border border-[#E5E5E5] p-3 text-xs flex flex-wrap justify-between gap-2">
                            <div>
                              <span className="font-semibold text-[#080808]">{a.action}</span>{' '}
                              <span className="text-[#595959]">in {a.module}</span>{' '}
                              <span className="uppercase text-[10px] border border-[#D4D4D4] px-1.5 py-0.5 ml-1">
                                {a.result}
                              </span>
                            </div>
                            <span className="text-[#595959]">
                              {new Date(a.createdAt).toLocaleString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {detailTab === 'logins' && (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {detail.loginHistory.length === 0 ? (
                        <p className="text-xs text-[#595959]">No login attempts recorded yet.</p>
                      ) : (
                        detail.loginHistory.map((l) => (
                          <div key={l.id} className="border border-[#E5E5E5] p-3 text-xs flex flex-wrap justify-between gap-2">
                            <div>
                              <span className="font-semibold uppercase">{l.result}</span>
                              {l.failureReason ? ` (${l.failureReason})` : ''} &middot; IP:{' '}
                              {l.ipAddress || 'local'}
                            </div>
                            <span className="text-[#595959]">
                              {new Date(l.createdAt).toLocaleString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {detailTab === 'sessions' && (
                    <div className="space-y-4">
                      {can('security.manage_sessions') &&
                        detail.sessions.some((s) => s.isActive) && (
                          <button
                            type="button"
                            onClick={() => handleRevokeSession(detail.user.id, null)}
                            className="border border-[#B91C1C] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#B91C1C] hover:bg-[#B91C1C] hover:text-[#FFFFFF]"
                          >
                            Revoke All Active Sessions
                          </button>
                        )}
                      <div className="space-y-2">
                        {detail.sessions.length === 0 ? (
                          <p className="text-xs text-[#595959]">No sessions recorded.</p>
                        ) : (
                          detail.sessions.map((s) => (
                            <div
                              key={s.id}
                              className="border border-[#E5E5E5] p-3 text-xs flex flex-wrap items-center justify-between gap-2"
                            >
                              <div>
                                <p className="font-medium text-[#080808]">
                                  {s.isActive ? 'Active Session' : `Revoked (${s.revokeReason || 'expired'})`}
                                </p>
                                <p className="text-[#595959]">
                                  IP: {s.ipAddress || 'local'} &middot; Last seen:{' '}
                                  {new Date(s.lastSeenAt).toLocaleString()}
                                </p>
                              </div>
                              {s.isActive && can('security.manage_sessions') && (
                                <button
                                  type="button"
                                  onClick={() => handleRevokeSession(detail.user.id, s.id)}
                                  className="border border-[#080808] px-3 py-1 text-[11px] uppercase tracking-[0.14em] hover:bg-[#080808] hover:text-[#FFFFFF]"
                                >
                                  Revoke
                                </button>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>
          )}
        </div>
      ) : (
        /* Role Templates Editor */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-2">
            {roleTemplates.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setEditingRoleKey(r.key)}
                className={`w-full text-left border p-4 transition-colors ${
                  editingRoleKey === r.key
                    ? 'border-[#080808] bg-[#FFFFFF]'
                    : 'border-[#E5E5E5] bg-[#FAF9F7] hover:border-[#080808]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em]">
                    {r.label}
                  </span>
                  <span className="text-xs text-[#595959]">{r.permissions?.length || 0} perms</span>
                </div>
                <p className="mt-1 text-xs text-[#595959]">{r.description}</p>
              </button>
            ))}
          </div>

          <form onSubmit={handleSaveRoleTemplate} className="lg:col-span-8 border border-[#E5E5E5] bg-[#FFFFFF] p-6 space-y-5">
            <div className="flex items-center gap-2 border-b border-[#E5E5E5] pb-3">
              <Shield aria-hidden="true" className="h-4 w-4" />
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">
                Template: {ROLE_LABELS[editingRoleKey] || editingRoleKey}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                  Display Label
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={roleDraft.label}
                  onChange={(e) => setRoleDraft((d) => ({ ...d, label: e.target.value }))}
                  className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                  Description
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={roleDraft.description}
                  onChange={(e) => setRoleDraft((d) => ({ ...d, description: e.target.value }))}
                  className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <PermissionMatrix
              selectedPermissions={roleDraft.permissions}
              onChange={(perms) => setRoleDraft((d) => ({ ...d, permissions: perms }))}
              disabled={!isSuperAdmin}
              allowManageAdmins={isSuperAdmin}
            />

            {isSuperAdmin ? (
              <button
                type="submit"
                disabled={savingRole}
                className="min-h-[44px] bg-[#080808] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF]"
              >
                {savingRole ? 'Saving Template...' : 'Save Role Template'}
              </button>
            ) : (
              <p className="text-xs text-[#595959]">
                Only the Super Admin can modify global role templates.
              </p>
            )}
          </form>
        </div>
      )}

      {/* Create Employee Drawer/Panel */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080808]/60 p-4 overflow-y-auto">
          <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto border border-[#080808] bg-[#FFFFFF] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#595959]">
                  New Account Provisioning
                </p>
                <h2 className="mt-1 font-editorial text-2xl">Create Employee Account</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                aria-label="Close create employee dialog"
                className="p-2 border border-[#E5E5E5] hover:border-[#080808]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                    Employee Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.name}
                    onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
                    className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                    Work Email Address <span aria-hidden="true">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={createForm.email}
                    onChange={(e) => setCreateForm((f) => ({ ...f, email: e.target.value }))}
                    className="mt-1.5 w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                    Role Template
                  </label>
                  <select
                    value={createForm.role}
                    onChange={(e) => handleCreateRoleChange(e.target.value)}
                    className="mt-1.5 w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-sm"
                  >
                    {EMPLOYEE_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.14em]">
                    Initial Account Status
                  </label>
                  <select
                    value={createForm.status}
                    onChange={(e) => setCreateForm((f) => ({ ...f, status: e.target.value }))}
                    className="mt-1.5 w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-sm"
                  >
                    <option value={USER_STATUSES.PENDING_SETUP}>
                      Active upon password setup (Recommended)
                    </option>
                    <option value={USER_STATUSES.INACTIVE}>Inactive (Hold access)</option>
                  </select>
                </div>
              </div>

              {createForm.role !== ROLES.SUPER_ADMIN && (
                <div>
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em]">
                    Customize Individual Permissions
                  </h3>
                  <PermissionMatrix
                    selectedPermissions={createForm.permissions}
                    onChange={(perms) => setCreateForm((f) => ({ ...f, permissions: perms }))}
                    disabled={!can('users.manage_permissions')}
                    allowManageAdmins={isSuperAdmin}
                  />
                </div>
              )}

              {createError && (
                <div role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                  {createError}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-[#E5E5E5] pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="min-h-[44px] border border-[#D4D4D4] px-5 py-2 text-xs font-medium uppercase tracking-[0.14em]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createBusy}
                  className="min-h-[44px] bg-[#080808] px-6 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF]"
                >
                  {createBusy ? 'Provisioning...' : 'Create & Issue Setup Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        destructive={confirmState.destructive}
        requireReauth={confirmState.requireReauth}
        busy={confirmState.busy}
        error={confirmState.error}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
      />
    </div>
  );
}
