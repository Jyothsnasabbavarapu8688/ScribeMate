import React, { useState } from 'react';
import {
  LayoutDashboard,
  Briefcase,
  ClipboardCheck,
  Calendar,
  ShieldCheck,
  GraduationCap,
  Award,
  Bell,
  User,
  Settings,
  Upload,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { Card, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import CalendarView from '../../components/ui/CalendarView';
import { Input } from '../../components/ui/Input';
import NotificationsPanel from '../shared/NotificationsPanel';

export default function VolunteerDashboard() {
  const { user } = useAuth();
  const { store, updateRequest, updateVolunteerProfile, pushNotification } = useAppData();

  const [activeTab, setActiveTab] = useState('overview');
  const [docTitle, setDocTitle] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // Match logged-in volunteer profile or fallback to first volunteer
  const myProfile =
    store.volunteerProfiles.find((v) => v.userId === user?.id) ||
    store.volunteerProfiles[0];

  const isVerified = myProfile?.verificationStatus === 'Verified';

  const opportunities = store.requests.filter(
    (r) =>
      ['Request Submitted', 'Searching for Volunteers', 'Approval Required'].includes(r.status) &&
      r.primaryVolunteerId !== myProfile?.id
  );

  const myAssignments = store.requests.filter(
    (r) => r.primaryVolunteerId === myProfile?.id || r.backupVolunteerId === myProfile?.id
  );

  const unreadNotifs = store.notifications.filter((n) => !n.read).length;

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'opportunities', label: 'Available Opportunities', icon: Briefcase, badge: opportunities.length },
    { id: 'assignments', label: 'My Assignments', icon: ClipboardCheck, badge: myAssignments.length },
    { id: 'calendar', label: 'Availability Calendar', icon: Calendar },
    { id: 'verification', label: 'Verification', icon: ShieldCheck },
    { id: 'training', label: 'Training', icon: GraduationCap },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleAcceptOpportunity = (req) => {
    if (!isVerified) return;
    const nextStatus = req.isExamRequest ? 'Eligibility Review' : 'Volunteer Confirmed';
    updateRequest(
      req.id,
      (prev) => ({
        ...prev,
        primaryVolunteerId: myProfile.id,
        status: nextStatus,
        history: [
          ...prev.history,
          {
            status: nextStatus,
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
            note: req.isExamRequest
              ? `Volunteer ${myProfile.name} accepted; pending exam authority approval.`
              : `Volunteer ${myProfile.name} accepted assignment.`,
          },
        ],
      }),
      {
        actor: myProfile.name,
        role: 'volunteer',
        action: 'VOLUNTEER_ACCEPTED',
        note: `Accepted ${req.id}`,
      }
    );
    pushNotification(
      'Volunteer Approval',
      `Volunteer Assigned to ${req.id}`,
      `${myProfile.name} accepted this request.`
    );
  };

  const handleCompleteAssignment = (req) => {
    updateRequest(
      req.id,
      (prev) => ({
        ...prev,
        status: 'Completed',
        history: [
          ...prev.history,
          {
            status: 'Completed',
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
            note: 'Marked completed by assigned volunteer.',
          },
        ],
      }),
      {
        actor: myProfile.name,
        role: 'volunteer',
        action: 'ASSIGNMENT_COMPLETED',
        note: `Completed ${req.id}`,
      }
    );
  };

  const handleRequestCancellation = (req) => {
    updateRequest(
      req.id,
      (prev) => ({
        ...prev,
        status: 'Replacement Pending',
        history: [
          ...prev.history,
          {
            status: 'Replacement Pending',
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
            note: 'Volunteer requested cancellation; replacement search initiated.',
          },
        ],
      }),
      {
        actor: myProfile.name,
        role: 'volunteer',
        action: 'VOLUNTEER_CANCELLATION_REQUESTED',
        note: `Replacement needed for ${req.id}`,
      }
    );
    pushNotification(
      'Replacement Update',
      `Replacement Pending for ${req.id}`,
      'Volunteer requested cancellation; replacement workflow triggered.'
    );
  };

  const handleToggleSlot = (slotId) => {
    updateVolunteerProfile(myProfile.id, (prev) => ({
      ...prev,
      calendarSlots: prev.calendarSlots.map((slot) =>
        slot.id === slotId
          ? { ...slot, status: slot.status === 'available' ? 'unavailable' : 'available' }
          : slot
      ),
    }));
  };

  const handleDocumentUpload = (e) => {
    e.preventDefault();
    if (!docTitle.trim()) return;
    updateVolunteerProfile(myProfile.id, (prev) => ({
      ...prev,
      documentsSubmitted: [
        ...prev.documentsSubmitted,
        {
          id: `doc-${Date.now()}`,
          name: docTitle.trim(),
          status: 'Under Review',
          uploadedAt: new Date().toISOString().slice(0, 10),
        },
      ],
    }));
    setDocTitle('');
    setUploadSuccess(true);
  };

  return (
    <DashboardLayout
      roleLabel="Helper"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-soft flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-ink-main">
                  Hello, {myProfile.name}
                </h1>
                <StatusBadge status={myProfile.verificationStatus} />
              </div>
              <p className="text-sm text-ink-secondary mt-1">
                {myProfile.qualifications} • {myProfile.languages.join(', ')}
              </p>
            </div>
            <Button onClick={() => setActiveTab('opportunities')}>Browse Opportunities</Button>
          </div>

          {!isVerified && (
            <div role="alert" className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex items-start gap-3 text-sm text-amber-950">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-bold">Verification Required Before Accepting Requests</p>
                <p className="text-xs mt-0.5">
                  Unverified volunteers cannot accept assignments requiring verification. Upload your ID and qualification documents in the Verification tab.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card>
              <p className="text-xs font-bold uppercase text-ink-muted">Confirmed Assignments</p>
              <p className="text-3xl font-extrabold text-primary mt-1">{myAssignments.length}</p>
            </Card>
            <Card>
              <p className="text-xs font-bold uppercase text-ink-muted">Open Opportunities</p>
              <p className="text-3xl font-extrabold text-secondary mt-1">{opportunities.length}</p>
            </Card>
            <Card>
              <p className="text-xs font-bold uppercase text-ink-muted">Completed Sessions</p>
              <p className="text-3xl font-extrabold text-semantic-success mt-1">{myProfile.completedCount}</p>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'opportunities' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-2xl font-extrabold text-ink-main">Available Opportunities</h1>
            <StatusBadge status={myProfile.verificationStatus} />
          </div>

          {!isVerified && (
            <div role="alert" className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-950">
              Your account is currently {myProfile.verificationStatus}. Accept actions are locked until verification is approved.
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {opportunities.map((req) => (
              <Card key={req.id} className="flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-primary">{req.id} • {req.category}</span>
                    <StatusBadge status={req.status} />
                  </div>
                  <h3 className="text-lg font-bold text-ink-main">{req.title}</h3>
                  <p className="text-sm text-ink-secondary">{req.description}</p>
                  <p className="text-xs text-ink-muted">
                    {req.date} at {req.time} ({req.durationHours} hrs) • {req.location} • {req.preferredLanguage}
                  </p>
                  {req.isExamRequest && (
                    <p className="text-xs font-semibold text-primary bg-primary-50 p-2 rounded-lg">
                      Exam Request: Final examination scribe approval belongs to the examination authority.
                    </p>
                  )}
                </div>
                <div className="pt-3 border-t border-surface-border flex items-center justify-between gap-2">
                  <span className="text-xs text-ink-muted">Contact details protected</span>
                  <Button
                    size="sm"
                    disabled={!isVerified}
                    onClick={() => handleAcceptOpportunity(req)}
                  >
                    {isVerified ? 'Accept Request' : 'Verification Required'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'assignments' && (
        <div className="space-y-4">
          <h1 className="text-2xl font-extrabold text-ink-main">My Assignments & History</h1>
          <div className="space-y-4">
            {myAssignments.map((req) => (
              <Card key={req.id} className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-primary">{req.id} • {req.category}</span>
                    <h3 className="text-lg font-bold text-ink-main">{req.title}</h3>
                    <p className="text-xs text-ink-secondary mt-1">
                      {req.date} at {req.time} • {req.location}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </div>

                {req.status !== 'Completed' && req.status !== 'Cancelled' && (
                  <div className="flex flex-wrap gap-3 pt-2 border-t border-surface-border">
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={CheckCircle2}
                      onClick={() => handleCompleteAssignment(req)}
                    >
                      Confirm Task Completion
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      icon={XCircle}
                      onClick={() => handleRequestCancellation(req)}
                    >
                      Request Cancellation / Replacement
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'calendar' && (
        <Card>
          <CardHeader
            title="Availability Calendar"
            subtitle="Manage your available, booked, and unavailable time slots"
          />
          <CalendarView
            slots={myProfile.calendarSlots}
            interactive
            onToggleSlot={handleToggleSlot}
          />
        </Card>
      )}

      {activeTab === 'verification' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-6 space-y-4">
            <CardHeader
              title="Identity & Qualification Documents"
              subtitle="Files are encrypted and reviewed only by authorized verifiers"
              action={<StatusBadge status={myProfile.verificationStatus} />}
            />
            <ul className="space-y-2.5">
              {myProfile.documentsSubmitted.map((doc) => (
                <li
                  key={doc.id}
                  className="p-3.5 rounded-xl bg-surface-bg border border-surface-border flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-bold text-sm text-ink-main">{doc.name}</p>
                    <p className="text-xs text-ink-muted">Uploaded: {doc.uploadedAt}</p>
                  </div>
                  <StatusBadge status={doc.status} />
                </li>
              ))}
            </ul>
          </Card>

          <Card className="lg:col-span-6 space-y-4">
            <CardHeader title="Upload Additional Credential (Demo)" />
            <form onSubmit={handleDocumentUpload} className="space-y-4">
              <Input
                label="Document Title"
                required
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="e.g., M.Sc. Degree Marksheet or Scribe Workshop Certificate"
              />
              <Input label="Select File (PDF / Image)" type="file" accept=".pdf,image/*" />
              {uploadSuccess && (
                <p role="status" className="text-xs font-semibold text-semantic-success">
                  Document queued for verification review (Demo Mode).
                </p>
              )}
              <Button type="submit" icon={Upload}>
                Submit Document for Review
              </Button>
            </form>
          </Card>
        </div>
      )}

      {activeTab === 'training' && (
        <Card className="space-y-4">
          <CardHeader title="Volunteer Training Materials" subtitle="Required orientation modules for verified scribes and companions" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                title: 'Examination Scribe Ethics & Neutrality',
                desc: 'Guidelines on reading questions verbatim, avoiding hints, handling diagrams, and following invigilator instructions.',
                done: true,
              },
              {
                title: 'Assistive Etiquette & Dignity-First Support',
                desc: 'Best practices for guiding persons with visual or mobility disabilities in libraries, offices, and hospitals.',
                done: true,
              },
            ].map((mod) => (
              <div key={mod.title} className="p-4 rounded-xl bg-surface-bg border border-surface-border space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-ink-main">{mod.title}</h3>
                  <StatusBadge status="Completed" />
                </div>
                <p className="text-xs text-ink-secondary">{mod.desc}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'certificates' && (
        <Card>
          <CardHeader title="Service & Verification Certificates" />
          <div className="p-5 rounded-xl bg-surface-bg border border-surface-border flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-bold text-ink-main">Verified Scribe Orientation Record</p>
              <p className="text-xs text-ink-secondary">Issued in Demo Mode for {myProfile.name}</p>
            </div>
            <StatusBadge status="Verified" />
          </div>
        </Card>
      )}

      {activeTab === 'notifications' && <NotificationsPanel />}

      {activeTab === 'profile' && (
        <Card className="max-w-2xl space-y-3">
          <CardHeader title="Volunteer Profile" />
          <p className="text-sm"><strong>Skills:</strong> {myProfile.skills.join(', ')}</p>
          <p className="text-sm"><strong>Languages:</strong> {myProfile.languages.join(', ')}</p>
          <p className="text-sm"><strong>Service Locations:</strong> {myProfile.serviceLocations.join(', ')}</p>
          <p className="text-sm"><strong>Qualifications:</strong> {myProfile.qualifications}</p>
        </Card>
      )}

      {activeTab === 'settings' && (
        <Card className="max-w-2xl">
          <CardHeader title="Volunteer Account Settings" subtitle="Notification and service radius preferences are managed via Accessibility & Notifications." />
        </Card>
      )}
    </DashboardLayout>
  );
}
