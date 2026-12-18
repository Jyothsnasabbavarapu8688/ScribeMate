import React, { useState } from 'react';
import { Bell, CheckCheck, ShieldAlert, PhoneCall } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export default function NotificationsPanel() {
  const { store, markNotificationRead, markAllNotificationsRead, pushNotification } = useAppData();
  const { user } = useAuth();
  const [prefs, setPrefs] = useState({
    requestUpdates: true,
    reminders: true,
    institutionApprovals: true,
  });
  const [emergencyContact, setEmergencyContact] = useState(
    user?.emergencyContact || { name: 'Ramesh Rao', phone: '+91 90000 00199' }
  );
  const [visitSent, setVisitSent] = useState(false);

  const handleNotifyEmergencyContact = (e) => {
    e.preventDefault();
    if (!emergencyContact.name.trim() || !emergencyContact.phone.trim()) return;
    pushNotification(
      'Assignment Reminder',
      'Planned Visit Update Prepared',
      `Simulated check-in alert sent to ${emergencyContact.name} for planned assistance visit.`
    );
    setVisitSent(true);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-soft space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-ink-main">Notifications Center</h2>
            <p className="text-sm text-ink-secondary">
              Track confirmations, volunteer approvals, institution decisions, reminders, and replacement updates.
            </p>
          </div>
          <Button size="sm" variant="outline" icon={CheckCheck} onClick={markAllNotificationsRead}>
            Mark All as Read
          </Button>
        </div>

        <ul className="divide-y divide-surface-border">
          {store.notifications.map((n) => (
            <li
              key={n.id}
              className={`py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                n.read ? 'opacity-75' : 'bg-blue-50/40 -mx-3 px-3 rounded-xl'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Bell className={`w-4 h-4 ${n.read ? 'text-ink-muted' : 'text-primary'}`} aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {n.type}
                  </span>
                  {!n.read && (
                    <span className="px-2 py-0.5 rounded-full bg-primary text-white text-[10px] font-bold">
                      Unread
                    </span>
                  )}
                </div>
                <p className="font-bold text-sm text-ink-main">{n.title}</p>
                <p className="text-sm text-ink-secondary">{n.message}</p>
                <p className="text-xs text-ink-muted">{n.createdAt}</p>
              </div>
              {!n.read && (
                <Button size="sm" variant="outline" onClick={() => markNotificationRead(n.id)}>
                  Mark Read
                </Button>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Planned Assistance Emergency Contact Notification */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-soft space-y-4">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
            <ShieldAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Trusted Contact Planned Visit Update</span>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 font-medium">
            Important: ScribeMate is a planned assistance coordination platform and is <strong>not</strong> an emergency-response or medical dispatch service. For urgent emergencies, contact local emergency services directly.
          </div>

          <form onSubmit={handleNotifyEmergencyContact} className="space-y-3">
            <Input
              label="Trusted Contact Name"
              value={emergencyContact.name}
              onChange={(e) => setEmergencyContact((p) => ({ ...p, name: e.target.value }))}
            />
            <Input
              label="Contact Phone"
              value={emergencyContact.phone}
              onChange={(e) => setEmergencyContact((p) => ({ ...p, phone: e.target.value }))}
            />
            <Button type="submit" variant="secondary" icon={PhoneCall}>
              Share Planned Session Update (Demo)
            </Button>
            {visitSent && (
              <p role="status" className="text-xs font-semibold text-semantic-success">
                Simulated planned visit update logged in Demo Mode.
              </p>
            )}
          </form>
        </div>

        {/* Notification Preferences */}
        <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-soft space-y-4">
          <h3 className="text-lg font-bold text-ink-main">Notification Preferences</h3>
          <div className="space-y-3 text-sm">
            {[
              { key: 'requestUpdates', label: 'Request confirmation & replacement alerts' },
              { key: 'institutionApprovals', label: 'Institution & eligibility approval results' },
              { key: 'reminders', label: '24-hour & 2-hour session reminders' },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-bg border border-surface-border cursor-pointer">
                <span className="font-medium text-ink-main">{item.label}</span>
                <input
                  type="checkbox"
                  checked={prefs[item.key]}
                  onChange={(e) => setPrefs((p) => ({ ...p, [item.key]: e.target.checked }))}
                  className="w-5 h-5 rounded text-primary"
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
