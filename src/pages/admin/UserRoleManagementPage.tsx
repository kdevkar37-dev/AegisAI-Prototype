import React, { useState } from 'react';
import { History, Plus, Shield, UserCheck } from 'lucide-react';
import { PortalLayout } from '@/layouts/PortalLayout';
import { useAegisStore } from '@/contexts/AegisStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { ROLE_PERMISSIONS_MAP } from '@/data/mockUsers';
import { ColumnDef, DataTable } from '@/components/tables/DataTable';
import {
  Badge,
  Button,
  Input,
  Modal,
  PageHeader,
  Select,
  StatusBadge,
} from '@/components/common/UI';
import { AccountStatus, PermissionKey, ShelterSubtype, UserAccount, UserRole } from '@/types';
import { formatDateTime, generateId } from '@/utils/formatters';

const ALL_PERMISSIONS: PermissionKey[] = [
  'report:create',
  'report:verify',
  'incident:manage',
  'mission:dispatch',
  'mission:execute',
  'hospital:manage_beds',
  'hospital:manage_transfers',
  'shelter:manage_capacity',
  'ngo:manage_volunteers',
  'admin:manage_users',
  'admin:manage_orgs',
  'admin:manage_ai',
  'admin:system_config',
  'admin:view_audit',
  'ai:run_simulation',
];

export const UserRoleManagementPage: React.FC = () => {
  const { users, upsertUser } = useAegisStore();
  const { toast } = useToast();

  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [editUser, setEditUser] = useState<UserAccount | null>(null);
  const [historyUser, setHistoryUser] = useState<UserAccount | null>(null);

  const filtered = roleFilter === 'all' ? users : users.filter((u) => u.role === roleFilter);

  const openCreateModal = () => {
    const now = new Date().toISOString();
    setEditUser({
      id: generateId('USR'),
      name: '',
      email: '',
      password: 'Password@123',
      phone: '',
      role: 'citizen',
      status: 'active',
      verified: true,
      permissions: ROLE_PERMISSIONS_MAP.citizen,
      address: { street: '', area: 'Pune', city: 'Pune', district: 'Pune', state: 'Maharashtra', pinCode: '411001' },
      notificationPrefs: { inApp: true, email: true, sms: false, push: true, criticalOnly: false },
      createdAt: now,
      lastActiveAt: now,
      loginHistory: [],
    });
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    upsertUser(editUser);
    toast({ title: 'User Account Saved', description: `${editUser.name} (${editUser.role}) updated.`, variant: 'success' });
    setEditUser(null);
  };

  const quickStatus = (u: UserAccount, status: AccountStatus) => {
    upsertUser({ ...u, status });
    toast({ title: `Account ${status}`, description: `${u.name} marked ${status}.`, variant: 'info' });
  };

  const columns: ColumnDef<UserAccount>[] = [
    {
      key: 'name',
      header: 'User & Email',
      sortable: true,
      sortValue: (u) => u.name,
      render: (u) => (
        <div>
          <p className="font-semibold text-slate-900 text-xs sm:text-sm">{u.name}</p>
          <p className="text-[11px] text-slate-500 font-mono">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role / Subtype',
      sortable: true,
      sortValue: (u) => u.role,
      render: (u) => (
        <div className="flex flex-wrap gap-1">
          <Badge tone="blue">{u.role.toUpperCase()}</Badge>
          {u.shelterSubtype && <Badge tone="purple">{u.shelterSubtype.toUpperCase()}</Badge>}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status & Verify',
      render: (u) => (
        <div className="flex items-center gap-1.5">
          <StatusBadge status={u.status} />
          {u.verified && <Badge tone="green">Verified</Badge>}
        </div>
      ),
    },
    {
      key: 'perms',
      header: 'RBAC Perms',
      render: (u) => <span className="text-xs text-slate-600">{u.permissions.length} assigned</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (u) => (
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="outline" onClick={() => setEditUser(u)}>
            <Shield className="h-3.5 w-3.5" /> Edit / RBAC
          </Button>
          <Button size="sm" variant="outline" onClick={() => setHistoryUser(u)}>
            <History className="h-3.5 w-3.5" /> History
          </Button>
          {u.status !== 'active' ? (
            <Button size="sm" variant="success" onClick={() => quickStatus(u, 'active')}>
              Activate
            </Button>
          ) : (
            <Button size="sm" variant="danger" onClick={() => quickStatus(u, 'suspended')}>
              Suspend
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <PortalLayout>
      <PageHeader
        title="User & RBAC Role Management"
        subtitle="Manage Citizens, Hospital users, Shelter/NGO/Govt managers, SDRF responders, and Disaster Authorities"
        actions={
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" /> Create User Account
          </Button>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(u) => u.id}
        searchPlaceholder="Search by name, email, or organization..."
        toolbarExtra={
          <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="all">All Roles ({users.length})</option>
            <option value="citizen">Citizens</option>
            <option value="hospital">Hospital Users</option>
            <option value="shelter">Shelter / NGO / Govt</option>
            <option value="responder">SDRF Responders</option>
            <option value="admin">System Admins</option>
          </Select>
        }
      />

      <Modal
        open={Boolean(editUser)}
        onClose={() => setEditUser(null)}
        title="Create / Edit User & RBAC Permissions"
        size="xl"
      >
        {editUser && (
          <form onSubmit={handleSaveUser} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Full Name"
                required
                value={editUser.name}
                onChange={(e) => setEditUser({ ...editUser, name: e.target.value })}
              />
              <Input
                label="Email"
                type="email"
                required
                value={editUser.email}
                onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
              />
              <Input
                label="Phone"
                required
                value={editUser.phone}
                onChange={(e) => setEditUser({ ...editUser, phone: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Select
                label="Primary Role"
                value={editUser.role}
                onChange={(e) => {
                  const nextRole = e.target.value as UserRole;
                  setEditUser({
                    ...editUser,
                    role: nextRole,
                    permissions: ROLE_PERMISSIONS_MAP[nextRole],
                  });
                }}
              >
                <option value="citizen">Citizen</option>
                <option value="hospital">Hospital User</option>
                <option value="shelter">Shelter / NGO / Govt User</option>
                <option value="responder">SDRF Responder</option>
                <option value="admin">System Admin / Authority</option>
              </Select>
              {editUser.role === 'shelter' && (
                <Select
                  label="Shelter Subtype"
                  value={editUser.shelterSubtype || 'rehab'}
                  onChange={(e) => setEditUser({ ...editUser, shelterSubtype: e.target.value as ShelterSubtype })}
                >
                  <option value="rehab">Rehabilitation Center</option>
                  <option value="ngo">NGO</option>
                  <option value="govt">Government Complex</option>
                </Select>
              )}
              <Select
                label="Account Status"
                value={editUser.status}
                onChange={(e) => setEditUser({ ...editUser, status: e.target.value as AccountStatus })}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </Select>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={editUser.verified}
                  onChange={(e) => setEditUser({ ...editUser, verified: e.target.checked })}
                />
                <UserCheck className="h-4 w-4 text-emerald-600" /> Account Identity Verified
              </label>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-700 mb-2">Granular RBAC Permissions</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ALL_PERMISSIONS.map((perm) => {
                  const has = editUser.permissions.includes(perm);
                  return (
                    <label key={perm} className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={has}
                        onChange={() =>
                          setEditUser({
                            ...editUser,
                            permissions: has
                              ? editUser.permissions.filter((p) => p !== perm)
                              : [...editUser.permissions, perm],
                          })
                        }
                      />
                      <span className="font-mono text-[11px]">{perm}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEditUser(null)}>Cancel</Button>
              <Button type="submit">Save Account & Permissions</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(historyUser)}
        onClose={() => setHistoryUser(null)}
        title={`Login & Activity History — ${historyUser?.name || ''}`}
      >
        {historyUser && (
          <div className="space-y-3 text-xs">
            <p className="text-slate-600">
              Account created: {formatDateTime(historyUser.createdAt)} • Last active: {formatDateTime(historyUser.lastActiveAt)}
            </p>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
              {historyUser.loginHistory.length === 0 ? (
                <p className="p-4 text-slate-500">No recorded login events.</p>
              ) : (
                historyUser.loginHistory.map((lh) => (
                  <div key={lh.id} className="p-3 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">{lh.device}</p>
                      <p className="text-slate-500 font-mono">{lh.ipAddress}</p>
                    </div>
                    <div className="text-right">
                      <Badge tone={lh.success ? 'green' : 'red'}>{lh.success ? 'Success' : 'Failed'}</Badge>
                      <p className="text-[11px] text-slate-400 mt-0.5">{formatDateTime(lh.timestamp)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>
    </PortalLayout>
  );
};
