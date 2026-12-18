import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  PlusCircle,
  ClipboardList,
  Bell,
  ShieldAlert,
  UserPlus,
  History,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { Card, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import { Input } from '../../components/ui/Input';
import BookingWizard from '../beneficiary/BookingWizard';
import NotificationsPanel from '../shared/NotificationsPanel';

export default function CaregiverDashboard() {
  const { user } = useAuth();
  const { store, addConsent, updateConsentStatus } = useAppData();

  const [activeTab, setActiveTab] = useState('overview');
  const [newBenName, setNewBenName] = useState('');
  const [newRelation, setNewRelation] = useState('');
  const [selectedConsentId, setSelectedConsentId] = useState(
    store.consents.find((c) => c.permissionStatus === 'Granted')?.id || ''
  );

  const grantedConsents = store.consents.filter((c) => c.permissionStatus === 'Granted');
  const selectedBeneficiary = store.consents.find((c) => c.id === selectedConsentId);
  const canBookForSelected = selectedBeneficiary?.permissionStatus === 'Granted';

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'beneficiaries', label: 'Linked Family Members', icon: Users },
    { id: 'new-request', label: 'Book Assistance on Behalf', icon: PlusCircle },
    { id: 'requests', label: 'Permitted Bookings', icon: ClipboardList },
    { id: 'consent-history', label: 'Consent History', icon: History },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  const handleRequestConnection = (e) => {
    e.preventDefault();
    if (!newBenName.trim() || !newRelation.trim()) return;
    addConsent({
      caregiverId: user?.id || 'usr-care-01',
      beneficiaryId: `usr-ben-${Date.now().toString().slice(-3)}`,
      beneficiaryName: newBenName.trim(),
      relationship: newRelation.trim(),
      scope: ['Create requests on behalf', 'View schedule'],
    });
    setNewBenName('');
    setNewRelation('');
  };

  return (
    <DashboardLayout
      roleLabel="Family & Caregiver"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-soft flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-ink-main">
                Family &amp; Caregiver Workspace — {user?.name || 'Lakshmi Devi'}
              </h1>
              <p className="text-sm text-ink-secondary mt-1">
                Coordinate assistance respectfully within verified consent permissions.
              </p>
            </div>
            <Button
              icon={PlusCircle}
              disabled={grantedConsents.length === 0}
              onClick={() => setActiveTab('new-request')}
            >
              Book Assistance on Behalf
            </Button>
          </div>

          {/* Consent Cards */}
          <Card>
            <CardHeader title="Linked People & Permission Status" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {store.consents.map((c) => (
                <div key={c.id} className="p-4 rounded-xl bg-surface-bg border border-surface-border space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-ink-main">{c.beneficiaryName}</p>
                    <StatusBadge status={c.permissionStatus} />
                  </div>
                  <p className="text-xs text-ink-secondary">{c.relationship}</p>
                  <ul className="text-xs text-ink-secondary list-disc pl-4 space-y-0.5">
                    {c.scope.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                  {c.permissionStatus !== 'Granted' && (
                    <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 p-2 rounded-lg">
                      Actions locked: Permission is {c.permissionStatus}. Only Granted consent allows booking.
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'beneficiaries' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7">
            <CardHeader title="Manage Family Connections" />
            <div className="space-y-3">
              {store.consents.map((c) => (
                <div key={c.id} className="p-4 rounded-xl bg-surface-bg border border-surface-border flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-ink-main">{c.beneficiaryName}</p>
                    <p className="text-xs text-ink-secondary">{c.relationship} • Expires: {c.expiresAt}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={c.permissionStatus} />
                    {c.permissionStatus === 'Granted' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateConsentStatus(c.id, 'Revoked')}
                      >
                        Revoke
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader title="Add Family Connection Request" />
            <form onSubmit={handleRequestConnection} className="space-y-4">
              <Input
                label="Person Needing Help (Full Name)"
                required
                value={newBenName}
                onChange={(e) => setNewBenName(e.target.value)}
                placeholder="Enter full name"
              />
              <Input
                label="Relationship"
                required
                value={newRelation}
                onChange={(e) => setNewRelation(e.target.value)}
                placeholder="e.g., Parent, Sibling, Guardian"
              />
              <Button type="submit" icon={UserPlus} className="w-full">
                Send Consent Request
              </Button>
            </form>
          </Card>
        </div>
      )}

      {activeTab === 'new-request' && (
        <div className="space-y-4">
          <Card>
            <CardHeader title="Select Person with Granted Consent" />
            <div className="flex flex-wrap gap-2">
              {store.consents.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedConsentId(c.id)}
                  className={`touch-target px-4 py-2 rounded-xl border text-sm font-semibold flex items-center gap-2 ${
                    selectedConsentId === c.id
                      ? 'border-primary bg-primary-50 text-primary'
                      : 'border-surface-border bg-white text-ink-main'
                  }`}
                >
                  <span>{c.beneficiaryName}</span>
                  <StatusBadge status={c.permissionStatus} />
                </button>
              ))}
            </div>
          </Card>

          {canBookForSelected ? (
            <BookingWizard
              beneficiaryOverride={{
                id: selectedBeneficiary.beneficiaryId,
                name: selectedBeneficiary.beneficiaryName,
              }}
              onComplete={() => setActiveTab('requests')}
            />
          ) : (
            <div role="alert" className="p-5 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3 text-sm text-semantic-error">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Unauthorized Action Blocked</p>
                <p className="text-xs mt-0.5">
                  You cannot book assistance for {selectedBeneficiary?.beneficiaryName || 'this person'} because their consent status is{' '}
                  <strong>{selectedBeneficiary?.permissionStatus || 'Not Granted'}</strong>.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'requests' && (
        <Card>
          <CardHeader title="Permitted Requests & Upcoming Assistance" />
          <div className="space-y-3">
            {store.requests.map((r) => (
              <div key={r.id} className="p-4 rounded-xl bg-surface-bg border border-surface-border flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-primary">{r.id} • For {r.beneficiaryName}</p>
                  <p className="font-bold text-sm text-ink-main">{r.title}</p>
                  <p className="text-xs text-ink-secondary">{r.date} at {r.time} • {r.location}</p>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'consent-history' && (
        <Card>
          <CardHeader title="Consent History" subtitle="Transparent log of granted, pending, expired, and revoked caregiver permissions" />
          <div className="space-y-3">
            {store.consents.map((c) => (
              <div key={c.id} className="p-4 rounded-xl bg-surface-bg border border-surface-border flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-sm text-ink-main">{c.beneficiaryName} ({c.relationship})</p>
                  <p className="text-xs text-ink-secondary">Granted: {c.grantedAt} • Expiry/Note: {c.expiresAt}</p>
                </div>
                <StatusBadge status={c.permissionStatus} />
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'notifications' && <NotificationsPanel />}
    </DashboardLayout>
  );
}
