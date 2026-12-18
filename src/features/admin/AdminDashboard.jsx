import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  ClipboardList,
  BookOpenCheck,
  AlertOctagon,
  Bell,
  BarChart3,
  FileSearch,
  PlusCircle,
  Settings,
  UserPlus,
  Ban,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { Card, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import { Table, Pagination } from '../../components/ui/Table';
import Modal from '../../components/ui/Modal';
import { Input, Select, Textarea } from '../../components/ui/Input';
import BookingWizard from '../beneficiary/BookingWizard';
import NotificationsPanel from '../shared/NotificationsPanel';

const CANCELLATION_TREND_DATA = [
  { month: 'Aug', completed: 4, cancelled: 1 },
  { month: 'Sep', completed: 6, cancelled: 1 },
  { month: 'Oct', completed: 8, cancelled: 2 },
  { month: 'Nov', completed: 9, cancelled: 1 },
  { month: 'Dec', completed: 7, cancelled: 1 },
];

export default function AdminDashboard() {
  const { user: currentUser } = useAuth();
  const {
    store,
    updateRequest,
    updateVolunteerProfile,
    updateFeedbackStatus,
    addExamRule,
    adminAddUser,
    adminToggleBlockUser,
    adminRemoveUser,
    adminRemoveRequest,
    updateDisabilityCertificateStatus,
    removeDisabilityCertificate,
    resetAllDemoData,
  } = useAppData();

  const [activeTab, setActiveTab] = useState('overview');
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  // Modals for full admin control (Add / Block / Remove)
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'beneficiary',
    city: 'Hyderabad',
  });
  const [addUserErr, setAddUserErr] = useState('');

  const [blockTarget, setBlockTarget] = useState(null);
  const [blockReason, setBlockReason] = useState('Suspected fake or duplicate account');
  const [removeTarget, setRemoveTarget] = useState(null);

  const [newRule, setNewRule] = useState({
    authority: '',
    maxScribeQualification: '',
    compensatoryTimePerHourMin: 20,
    backupAllowed: true,
    notes: 'Final examination scribe approval belongs to the examination authority.',
  });

  const beneficiariesCount = store.users.filter((u) => u.role === 'beneficiary').length;
  const volunteersCount = store.users.filter((u) => u.role === 'volunteer').length;
  const blockedUsersCount = store.users.filter((u) => u.accountStatus === 'Blocked').length;
  const pendingVerifications = store.volunteerProfiles.filter(
    (v) => v.verificationStatus === 'Pending'
  ).length;
  const activeRequests = store.requests.filter(
    (r) => !['Completed', 'Cancelled', 'Rejected'].includes(r.status)
  ).length;
  const completedCount = store.requests.filter((r) => r.status === 'Completed').length;
  const openComplaints = store.feedback.filter((f) => f.status === 'Open').length;

  const filteredUsers = useMemo(() => {
    return store.users.filter((u) => {
      const q = userSearch.trim().toLowerCase();
      const accountStatus = u.accountStatus || 'Active';
      const matchQ =
        !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchRole = roleFilter === 'All' || u.role === roleFilter;
      const matchStatus = statusFilter === 'All' || accountStatus === statusFilter;
      return matchQ && matchRole && matchStatus;
    });
  }, [store.users, userSearch, roleFilter, statusFilter]);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const pagedUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize);

  const categoryChartData = useMemo(() => {
    const counts = {};
    store.requests.forEach((r) => {
      counts[r.category] = (counts[r.category] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [store.requests]);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users, badge: blockedUsersCount },
    { id: 'verifications', label: 'Volunteer Verification', icon: ShieldCheck, badge: pendingVerifications },
    { id: 'requests', label: 'Request Management', icon: ClipboardList },
    { id: 'exam-rules', label: 'Examination Rules', icon: BookOpenCheck },
    { id: 'complaints', label: 'Complaints', icon: AlertOctagon, badge: openComplaints },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
    { id: 'audit-logs', label: 'Audit Logs', icon: FileSearch },
    { id: 'assisted-booking', label: 'Assisted Booking', icon: PlusCircle },
    { id: 'settings', label: 'System Settings', icon: Settings },
  ];

  const handleCreateUser = (e) => {
    e.preventDefault();
    setAddUserErr('');
    if (!newUserForm.name.trim() || !newUserForm.email.includes('@')) {
      setAddUserErr('Please enter a valid name and email address.');
      return;
    }
    const duplicate = store.users.some(
      (u) => u.email.toLowerCase() === newUserForm.email.trim().toLowerCase()
    );
    if (duplicate) {
      setAddUserErr('A user with this email already exists.');
      return;
    }
    adminAddUser(newUserForm, currentUser?.name || 'Administrator');
    setNewUserForm({ name: '', email: '', phone: '', role: 'beneficiary', city: 'Hyderabad' });
    setAddModalOpen(false);
  };

  const handleConfirmBlock = () => {
    if (!blockTarget) return;
    adminToggleBlockUser(blockTarget.id, blockReason, currentUser?.name || 'Administrator');
    setBlockTarget(null);
    setBlockReason('Suspected fake or duplicate account');
  };

  const handleConfirmRemove = () => {
    if (!removeTarget) return;
    adminRemoveUser(removeTarget.id, currentUser?.name || 'Administrator');
    setRemoveTarget(null);
  };

  const handleAddRule = (e) => {
    e.preventDefault();
    if (!newRule.authority.trim() || !newRule.maxScribeQualification.trim()) return;
    addExamRule({
      ...newRule,
      allowOwnScribe: true,
      allowInstitutionPanel: true,
    });
    setNewRule((p) => ({ ...p, authority: '', maxScribeQualification: '' }));
  };

  return (
    <DashboardLayout
      roleLabel="Administrator"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-soft flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-ink-main">
                Platform Administration & Access Control
              </h1>
              <p className="text-sm text-ink-secondary mt-1">
                Full administrative access to add users, block fake accounts, remove unauthorized records, and audit platform activity.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button icon={UserPlus} onClick={() => { setActiveTab('users'); setAddModalOpen(true); }}>
                Add User
              </Button>
              <Button variant="outline" onClick={() => setActiveTab('users')}>
                Manage / Block Accounts
              </Button>
            </div>
          </div>

          {/* KPI Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card>
              <p className="text-xs font-bold uppercase text-ink-muted">Total Users</p>
              <p className="text-2xl font-extrabold text-ink-main mt-1">{store.users.length}</p>
            </Card>
            <Card>
              <p className="text-xs font-bold uppercase text-ink-muted">Need Help Users</p>
              <p className="text-2xl font-extrabold text-primary mt-1">{beneficiariesCount}</p>
            </Card>
            <Card>
              <p className="text-xs font-bold uppercase text-ink-muted">Helpers</p>
              <p className="text-2xl font-extrabold text-secondary mt-1">{volunteersCount}</p>
            </Card>
            <Card>
              <p className="text-xs font-bold uppercase text-ink-muted">Blocked / Fake Accounts</p>
              <p className="text-2xl font-extrabold text-semantic-error mt-1">{blockedUsersCount}</p>
            </Card>
            <Card>
              <p className="text-xs font-bold uppercase text-ink-muted">Pending Verifications</p>
              <p className="text-2xl font-extrabold text-semantic-warning mt-1">{pendingVerifications}</p>
            </Card>
            <Card>
              <p className="text-xs font-bold uppercase text-ink-muted">Active Requests</p>
              <p className="text-2xl font-extrabold text-primary mt-1">{activeRequests}</p>
            </Card>
            <Card>
              <p className="text-xs font-bold uppercase text-ink-muted">Completed Assistance</p>
              <p className="text-2xl font-extrabold text-semantic-success mt-1">{completedCount}</p>
            </Card>
            <Card>
              <p className="text-xs font-bold uppercase text-ink-muted">Open Complaints</p>
              <p className="text-2xl font-extrabold text-semantic-error mt-1">{openComplaints}</p>
            </Card>
          </div>

          {/* Interactive Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Requests by Category (Demo)" />
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#1D4ED8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <CardHeader title="Completion vs Cancellation Trends (Sample)" />
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={CANCELLATION_TREND_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="completed" stroke="#0F766E" strokeWidth={2.5} />
                    <Line type="monotone" dataKey="cancelled" stroke="#B91C1C" strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <Card className="space-y-4">
          <CardHeader
            title="User Management & Access Control"
            subtitle="Add new accounts, block fake or suspicious users, or remove accounts completely"
            action={
              <Button icon={UserPlus} onClick={() => setAddModalOpen(true)}>
                Add User
              </Button>
            }
          />
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              label="Search users"
              value={userSearch}
              onChange={(e) => {
                setUserSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name or email..."
            />
            <div className="sm:w-44">
              <Select
                label="Role"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="All">All Roles</option>
                <option value="beneficiary">Need Help</option>
                <option value="volunteer">Helper</option>
                <option value="caregiver">Family &amp; Caregiver</option>
                <option value="admin">Admin</option>
              </Select>
            </div>
            <div className="sm:w-44">
              <Select
                label="Account Status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Blocked">Blocked</option>
              </Select>
            </div>
          </div>

          <Table
            caption="Registered users with admin actions"
            data={pagedUsers}
            columns={[
              {
                key: 'name',
                header: 'Name',
                render: (r) => (
                  <div>
                    <span className="font-bold block">{r.name}</span>
                    {r.blockReason && r.accountStatus === 'Blocked' && (
                      <span className="text-[11px] text-semantic-error">{r.blockReason}</span>
                    )}
                  </div>
                ),
              },
              { key: 'email', header: 'Email' },
              {
                key: 'role',
                header: 'Role',
                render: (r) => <span className="capitalize font-semibold">{r.role}</span>,
              },
              {
                key: 'accountStatus',
                header: 'Status',
                render: (r) => <StatusBadge status={r.accountStatus || 'Active'} />,
              },
              {
                key: 'actions',
                header: 'Admin Actions',
                render: (r) => {
                  const isSelf = r.id === currentUser?.id;
                  const isBlocked = r.accountStatus === 'Blocked';
                  if (isSelf) {
                    return <span className="text-xs text-ink-muted font-medium">Current Admin</span>;
                  }
                  return (
                    <div className="flex flex-wrap items-center gap-2">
                      {isBlocked ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={CheckCircle2}
                          onClick={() =>
                            adminToggleBlockUser(r.id, '', currentUser?.name || 'Administrator')
                          }
                        >
                          Unblock
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          icon={Ban}
                          onClick={() => setBlockTarget(r)}
                        >
                          Block Fake
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="danger"
                        icon={Trash2}
                        aria-label={`Remove ${r.name}`}
                        onClick={() => setRemoveTarget(r)}
                      >
                        Remove
                      </Button>
                    </div>
                  );
                },
              },
            ]}
          />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </Card>
      )}

      {activeTab === 'verifications' && (
        <div className="space-y-6">
          <Card className="space-y-4">
            <CardHeader title="Volunteer Verification & Authenticity Control" />
            {store.volunteerProfiles.map((v) => (
              <div key={v.id} className="p-4 rounded-xl bg-surface-bg border border-surface-border flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-ink-main">{v.name}</p>
                  <p className="text-xs text-ink-secondary">{v.qualifications}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={v.verificationStatus} />
                  {v.verificationStatus !== 'Verified' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => updateVolunteerProfile(v.id, { verificationStatus: 'Verified' })}
                    >
                      Verify
                    </Button>
                  )}
                  {v.verificationStatus !== 'Blocked' ? (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => updateVolunteerProfile(v.id, { verificationStatus: 'Blocked' })}
                    >
                      Block Fake
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateVolunteerProfile(v.id, { verificationStatus: 'Pending' })}
                    >
                      Restore to Pending
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </Card>

          <Card className="space-y-4">
            <CardHeader
              title="Disability Certificates"
              subtitle="Verify, decline, or remove uploaded disability certificates"
            />
            {(store.disabilityCertificates || []).length === 0 ? (
              <p className="text-sm text-ink-secondary">No disability certificates uploaded yet.</p>
            ) : (
              (store.disabilityCertificates || []).map((cert) => (
                <div key={cert.id} className="p-4 rounded-xl bg-surface-bg border border-surface-border flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-ink-main">{cert.beneficiaryName}</p>
                      <StatusBadge status={cert.status} />
                    </div>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      {cert.certificateType} • {cert.disabilityType} • File: <strong>{cert.fileName}</strong>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {cert.status !== 'Verified' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          updateDisabilityCertificateStatus(
                            cert.id,
                            'Verified',
                            currentUser?.name || 'Administrator'
                          )
                        }
                      >
                        Verify Certificate
                      </Button>
                    )}
                    {cert.status !== 'Declined' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateDisabilityCertificateStatus(
                            cert.id,
                            'Declined',
                            currentUser?.name || 'Administrator'
                          )
                        }
                      >
                        Decline
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() =>
                        removeDisabilityCertificate(cert.id, currentUser?.name || 'Administrator')
                      }
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))
            )}
          </Card>
        </div>
      )}

      {activeTab === 'requests' && (
        <Card>
          <CardHeader title="All Platform Requests" subtitle="Review, cancel, or remove invalid/fake requests" />
          <Table
            caption="All assistance requests"
            data={store.requests}
            columns={[
              { key: 'id', header: 'ID', render: (r) => <span className="font-bold text-primary">{r.id}</span> },
              { key: 'category', header: 'Category' },
              { key: 'title', header: 'Title' },
              { key: 'date', header: 'Date' },
              { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
              {
                key: 'actions',
                header: 'Admin Actions',
                render: (r) => (
                  <div className="flex items-center gap-2">
                    {r.status !== 'Cancelled' && r.status !== 'Completed' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateRequest(
                            r.id,
                            { status: 'Cancelled' },
                            {
                              actor: currentUser?.name || 'Administrator',
                              role: 'admin',
                              action: 'REQUEST_BLOCKED_BY_ADMIN',
                              note: 'Flagged/cancelled by Administrator',
                            }
                          )
                        }
                      >
                        Cancel
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => adminRemoveRequest(r.id, currentUser?.name || 'Administrator')}
                    >
                      Remove
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </Card>
      )}

      {activeTab === 'exam-rules' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 space-y-3">
            <CardHeader title="Examination Scribe Rules" />
            {store.examRules.map((rule) => (
              <div key={rule.id} className="p-4 rounded-xl bg-surface-bg border border-surface-border space-y-1 text-sm">
                <p className="font-bold text-ink-main">{rule.authority}</p>
                <p className="text-xs text-ink-secondary">
                  <strong>Qualification Rule:</strong> {rule.maxScribeQualification}
                </p>
                <p className="text-xs text-ink-secondary">
                  Compensatory Time: {rule.compensatoryTimePerHourMin} min/hr • Backup Allowed: {rule.backupAllowed ? 'Yes' : 'No'}
                </p>
              </div>
            ))}
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader title="Add Examination Rule" />
            <form onSubmit={handleAddRule} className="space-y-4">
              <Input
                label="Examination Authority"
                required
                value={newRule.authority}
                onChange={(e) => setNewRule((p) => ({ ...p, authority: e.target.value }))}
              />
              <Input
                label="Qualification Requirement"
                required
                value={newRule.maxScribeQualification}
                onChange={(e) => setNewRule((p) => ({ ...p, maxScribeQualification: e.target.value }))}
              />
              <Input
                label="Compensatory Time (mins/hour)"
                type="number"
                value={newRule.compensatoryTimePerHourMin}
                onChange={(e) => setNewRule((p) => ({ ...p, compensatoryTimePerHourMin: Number(e.target.value) }))}
              />
              <Button type="submit" className="w-full">Save Rule</Button>
            </form>
          </Card>
        </div>
      )}

      {activeTab === 'complaints' && (
        <Card className="space-y-4">
          <CardHeader title="Complaint & Safeguarding Queue" />
          {store.feedback.map((f) => (
            <div key={f.id} className="p-4 rounded-xl bg-surface-bg border border-surface-border flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-primary">{f.id} • {f.type} • {f.requestId}</p>
                <p className="font-bold text-sm text-ink-main">{f.subject}</p>
                <p className="text-xs text-ink-secondary">{f.details}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={f.status} />
                {f.status === 'Open' && (
                  <Button size="sm" variant="secondary" onClick={() => updateFeedbackStatus(f.id, 'Resolved')}>
                    Mark Resolved
                  </Button>
                )}
              </div>
            </div>
          ))}
        </Card>
      )}

      {activeTab === 'notifications' && <NotificationsPanel />}

      {activeTab === 'analytics' && (
        <Card>
          <CardHeader title="Analytics & Operational Reports (Synthetic Demo)" />
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#0F766E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {activeTab === 'audit-logs' && (
        <Card>
          <CardHeader title="System Audit Logs" subtitle="Immutable-style action trail for governance and accountability" />
          <Table
            caption="Audit logs"
            data={store.auditLogs}
            columns={[
              { key: 'timestamp', header: 'Timestamp' },
              { key: 'actor', header: 'Actor' },
              { key: 'role', header: 'Role' },
              { key: 'action', header: 'Action', render: (r) => <span className="font-mono text-xs font-bold">{r.action}</span> },
              { key: 'target', header: 'Target' },
              { key: 'note', header: 'Note' },
            ]}
          />
        </Card>
      )}

      {activeTab === 'assisted-booking' && (
        <BookingWizard onComplete={() => setActiveTab('requests')} />
      )}

      {activeTab === 'settings' && (
        <Card className="max-w-xl space-y-4">
          <CardHeader title="System Settings (Demo Mode)" />
          <p className="text-sm text-ink-secondary">
            Admin provisioning is strictly controlled by backend IAM / Firebase Custom Claims in production.
          </p>
          <Button variant="outline" onClick={resetAllDemoData}>
            Reset All Demo Store Data
          </Button>
        </Card>
      )}

      {/* Add User Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New User Account (Administrator)"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          {addUserErr && (
            <p role="alert" className="text-xs font-semibold text-semantic-error">
              {addUserErr}
            </p>
          )}
          <Input
            label="Full Name"
            required
            value={newUserForm.name}
            onChange={(e) => setNewUserForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="Enter full name"
          />
          <Input
            label="Email Address"
            type="email"
            required
            value={newUserForm.email}
            onChange={(e) => setNewUserForm((p) => ({ ...p, email: e.target.value }))}
            placeholder="user@example.com"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Account Role"
              value={newUserForm.role}
              onChange={(e) => setNewUserForm((p) => ({ ...p, role: e.target.value }))}
            >
              <option value="beneficiary">Need Help</option>
              <option value="volunteer">Helper</option>
              <option value="caregiver">Family &amp; Caregiver</option>
              <option value="admin">Administrator</option>
            </Select>
            <Input
              label="City"
              value={newUserForm.city}
              onChange={(e) => setNewUserForm((p) => ({ ...p, city: e.target.value }))}
            />
          </div>
          <Input
            label="Phone Number"
            value={newUserForm.phone}
            onChange={(e) => setNewUserForm((p) => ({ ...p, phone: e.target.value }))}
            placeholder="+91 90000 00000"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" icon={UserPlus}>
              Create User
            </Button>
          </div>
        </form>
      </Modal>

      {/* Block Fake Account Modal */}
      <Modal
        isOpen={Boolean(blockTarget)}
        onClose={() => setBlockTarget(null)}
        title={blockTarget ? `Block Account — ${blockTarget.name}` : ''}
        footer={
          <>
            <Button variant="outline" onClick={() => setBlockTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" icon={Ban} onClick={handleConfirmBlock}>
              Confirm Block
            </Button>
          </>
        }
      >
        <div className="space-y-4 text-sm">
          <p className="text-ink-secondary">
            Blocking <strong>{blockTarget?.email}</strong> prevents this user from signing in and flags any volunteer profile as Blocked.
          </p>
          <Textarea
            label="Reason for Blocking (Audit Log)"
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value)}
          />
        </div>
      </Modal>

      {/* Remove Account Confirmation Modal */}
      <Modal
        isOpen={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        title={removeTarget ? `Remove Account — ${removeTarget.name}` : ''}
        footer={
          <>
            <Button variant="outline" onClick={() => setRemoveTarget(null)}>
              Keep Account
            </Button>
            <Button variant="danger" icon={Trash2} onClick={handleConfirmRemove}>
              Remove Permanently
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-secondary">
          Are you sure you want to remove <strong>{removeTarget?.name}</strong> ({removeTarget?.email}) from the platform? This action is recorded in the Administrator audit log.
        </p>
      </Modal>
    </DashboardLayout>
  );
}
