import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  loadInitialStore,
  persistDemoStore,
  resetDemoStore,
  dataService,
  isFirebaseConfigured,
} from '../services/api';
import { COLLECTIONS } from '../services/firebase';
import { useAuth } from './AuthContext';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const { user } = useAuth();
  const [store, setStore] = useState(() => loadInitialStore());

  useEffect(() => {
    persistDemoStore(store);
  }, [store]);

  // Sync collections from Firestore when live Firebase is connected and user is signed in
  useEffect(() => {
    if (!isFirebaseConfigured || !user) return;
    let cancelled = false;

    const safeFetch = async (col, filter = null) => {
      try {
        return await dataService.fetchCollection(col, filter);
      } catch {
        return [];
      }
    };

    const isAdmin = user.role === 'admin';
    const isVol = user.role === 'volunteer';
    const isCaregiver = user.role === 'caregiver';

    Promise.all([
      isAdmin ? safeFetch(COLLECTIONS.USERS) : Promise.resolve([user]),
      safeFetch(COLLECTIONS.VOLUNTEER_PROFILES),
      isAdmin
        ? safeFetch(COLLECTIONS.REQUESTS)
        : isVol
        ? safeFetch(COLLECTIONS.REQUESTS, { field: 'primaryVolunteerId', value: user.id })
        : safeFetch(COLLECTIONS.REQUESTS, { field: 'beneficiaryId', value: user.id }),
      isAdmin
        ? safeFetch(COLLECTIONS.MATCHES)
        : isVol
        ? safeFetch(COLLECTIONS.MATCHES, { field: 'volunteerId', value: user.id })
        : Promise.resolve([]),
      isAdmin
        ? safeFetch(COLLECTIONS.CONSENTS)
        : isCaregiver
        ? safeFetch(COLLECTIONS.CONSENTS, { field: 'caregiverId', value: user.id })
        : safeFetch(COLLECTIONS.CONSENTS, { field: 'beneficiaryId', value: user.id }),
      safeFetch(COLLECTIONS.EXAM_RULES),
      isAdmin
        ? safeFetch(COLLECTIONS.NOTIFICATIONS)
        : safeFetch(COLLECTIONS.NOTIFICATIONS, { field: 'userId', value: user.id }),
      isAdmin
        ? safeFetch(COLLECTIONS.FEEDBACK)
        : safeFetch(COLLECTIONS.FEEDBACK, { field: 'submittedByUid', value: user.id }),
      isAdmin ? safeFetch(COLLECTIONS.AUDIT_LOGS) : Promise.resolve([]),
      isAdmin
        ? safeFetch(COLLECTIONS.DISABILITY_CERTIFICATES)
        : safeFetch(COLLECTIONS.DISABILITY_CERTIFICATES, { field: 'userId', value: user.id }),
    ]).then(
      ([
        users,
        volunteerProfiles,
        requests,
        matches,
        consents,
        examRules,
        notifications,
        feedback,
        auditLogs,
        disabilityCertificates,
      ]) => {
        if (cancelled) return;
        setStore({
          users,
          volunteerProfiles,
          requests,
          matches,
          consents,
          examRules,
          notifications,
          feedback,
          auditLogs,
          disabilityCertificates,
        });
      }
    );

    return () => {
      cancelled = true;
    };
  }, [user]);

  const addAuditLog = useCallback((actor, role, action, target, note) => {
    const entry = {
      id: `AUD-${Date.now().toString().slice(-5)}`,
      actor,
      role,
      action,
      target,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      note,
    };
    setStore((prev) => ({
      ...prev,
      auditLogs: [entry, ...prev.auditLogs],
    }));
    if (isFirebaseConfigured) {
      dataService
        .setDocument(
          COLLECTIONS.AUDIT_LOGS,
          entry.id,
          { ...entry, actorUid: user?.id || 'system' },
          { omitTimestamps: true }
        )
        .catch(() => {});
    }
  }, [user]);

  const pushNotification = useCallback((type, title, message) => {
    const entry = {
      id: `NTF-${Date.now().toString().slice(-5)}`,
      userId: isFirebaseConfigured && user?.id ? user.id : 'all',
      type,
      title,
      message,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      read: false,
    };
    setStore((prev) => ({
      ...prev,
      notifications: [entry, ...prev.notifications],
    }));
    if (isFirebaseConfigured) {
      dataService.setDocument(COLLECTIONS.NOTIFICATIONS, entry.id, entry).catch(() => {});
    }
  }, [user]);

  const createRequest = useCallback(
    (reqPayload, actorName = 'Need Help User') => {
      const id = `REQ-2026-${Math.floor(1060 + Math.random() * 8900)}`;
      const isDraft = reqPayload.status === 'Draft';
      const newReq = {
        ...reqPayload,
        id,
        status: isDraft ? 'Draft' : 'Booking Submitted',
        primaryVolunteerId: null,
        backupVolunteerId: null,
        authorizedContactVisible: false,
        createdAt: new Date().toISOString(),
        history: [
          {
            status: isDraft ? 'Draft' : 'Booking Submitted',
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
            note: isDraft
              ? 'Saved as draft.'
              : reqPayload.isExamRequest
              ? 'Submitted. Pending matching & examination authority review.'
              : 'Submitted and queued for helper matching.',
          },
        ],
      };

      setStore((prev) => ({
        ...prev,
        requests: [newReq, ...prev.requests],
      }));

      if (isFirebaseConfigured) {
        dataService.setDocument(COLLECTIONS.REQUESTS, id, newReq).catch(() => {});
      }

      if (!isDraft) {
        pushNotification(
          'Booking Confirmation',
          `Booking ${id} Submitted`,
          `${newReq.title} has been submitted.`
        );
        addAuditLog(actorName, 'beneficiary', 'REQUEST_CREATED', id, newReq.category);
      }

      return newReq;
    },
    [pushNotification, addAuditLog]
  );

  const updateRequest = useCallback(
    (requestId, updater, auditInfo) => {
      let updatedDoc = null;
      setStore((prev) => ({
        ...prev,
        requests: prev.requests.map((r) => {
          if (r.id !== requestId) return r;
          updatedDoc = typeof updater === 'function' ? updater(r) : { ...r, ...updater };
          return updatedDoc;
        }),
      }));
      if (isFirebaseConfigured && updatedDoc) {
        dataService.setDocument(COLLECTIONS.REQUESTS, requestId, updatedDoc).catch(() => {});
      }
      if (auditInfo) {
        addAuditLog(auditInfo.actor, auditInfo.role, auditInfo.action, requestId, auditInfo.note);
      }
    },
    [addAuditLog]
  );

  const reviewMatch = useCallback(
    (matchId, decision, actorName) => {
      let updatedMatch = null;
      let updatedReq = null;
      setStore((prev) => {
        const targetMatch = prev.matches.find((m) => m.id === matchId);
        if (!targetMatch) return prev;

        const updatedMatches = prev.matches.map((m) => {
          if (m.id !== matchId) return m;
          updatedMatch = { ...m, status: decision === 'approve' ? 'Approved by User' : 'Declined' };
          return updatedMatch;
        });

        const updatedRequests = prev.requests.map((req) => {
          if (req.id !== targetMatch.requestId) return req;
          if (decision === 'approve') {
            const nextStatus = req.isExamRequest ? 'Approval Pending' : 'Helper Confirmed';
            updatedReq = {
              ...req,
              primaryVolunteerId: targetMatch.volunteerId,
              status: nextStatus,
              authorizedContactVisible: !req.isExamRequest,
              history: [
                ...req.history,
                {
                  status: nextStatus,
                  timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
                  note: req.isExamRequest
                    ? 'Proposed helper reviewed. Pending final examination authority approval.'
                    : 'Helper confirmed.',
                },
              ],
            };
            return updatedReq;
          }
          return req;
        });

        return {
          ...prev,
          matches: updatedMatches,
          requests: updatedRequests,
        };
      });

      if (isFirebaseConfigured) {
        if (updatedMatch) {
          dataService.updateDocument(COLLECTIONS.MATCHES, matchId, { status: updatedMatch.status }).catch(() => {});
        }
        if (updatedReq) {
          dataService.setDocument(COLLECTIONS.REQUESTS, updatedReq.id, updatedReq).catch(() => {});
        }
      }

      pushNotification(
        'Helper Confirmation',
        decision === 'approve' ? 'Helper Confirmed' : 'Helper Declined',
        `${actorName} ${decision === 'approve' ? 'approved' : 'declined'} match ${matchId}.`
      );
    },
    [pushNotification]
  );

  const updateVolunteerProfile = useCallback((volId, updater) => {
    let nextProfile = null;
    setStore((prev) => ({
      ...prev,
      volunteerProfiles: prev.volunteerProfiles.map((v) => {
        if (v.id !== volId) return v;
        nextProfile = typeof updater === 'function' ? updater(v) : { ...v, ...updater };
        return nextProfile;
      }),
    }));
    if (isFirebaseConfigured && nextProfile) {
      dataService.setDocument(COLLECTIONS.VOLUNTEER_PROFILES, volId, nextProfile).catch(() => {});
    }
  }, []);

  const addConsent = useCallback(
    (consentPayload) => {
      const deterministicId =
        consentPayload.caregiverId && consentPayload.beneficiaryId
          ? `${consentPayload.caregiverId}_${consentPayload.beneficiaryId}`
          : `CNS-${Date.now().toString().slice(-4)}`;
      const created = {
        id: deterministicId,
        permissionStatus: 'Pending',
        grantedAt: '—',
        expiresAt: 'Awaiting confirmation',
        ...consentPayload,
      };
      setStore((prev) => ({ ...prev, consents: [created, ...prev.consents] }));
      if (isFirebaseConfigured) {
        dataService.setDocument(COLLECTIONS.CONSENTS, created.id, created).catch(() => {});
      }
      pushNotification(
        'Consent Update',
        'Family & Caregiver Connection Requested',
        `Connection request sent for ${consentPayload.beneficiaryName}.`
      );
      return created;
    },
    [pushNotification]
  );

  const updateConsentStatus = useCallback((consentId, status) => {
    const grantedAt = status === 'Granted' ? new Date().toISOString().slice(0, 10) : undefined;
    setStore((prev) => ({
      ...prev,
      consents: prev.consents.map((c) =>
        c.id === consentId
          ? {
              ...c,
              permissionStatus: status,
              grantedAt: grantedAt || c.grantedAt,
            }
          : c
      ),
    }));
    if (isFirebaseConfigured) {
      dataService
        .updateDocument(COLLECTIONS.CONSENTS, consentId, {
          permissionStatus: status,
          ...(grantedAt ? { grantedAt } : {}),
        })
        .catch(() => {});
    }
  }, []);

  const addFeedback = useCallback(
    (fbPayload) => {
      const entry = {
        id: `FBK-${Date.now().toString().slice(-4)}`,
        status: fbPayload.type === 'Complaint' ? 'Open' : 'Resolved',
        createdAt: new Date().toISOString().slice(0, 10),
        submittedByUid: user?.id || null,
        ...fbPayload,
      };
      setStore((prev) => ({ ...prev, feedback: [entry, ...prev.feedback] }));
      if (isFirebaseConfigured) {
        dataService.setDocument(COLLECTIONS.FEEDBACK, entry.id, entry).catch(() => {});
      }
      pushNotification(
        'Feedback',
        `${fbPayload.type} Recorded`,
        `Your ${fbPayload.type.toLowerCase()} "${fbPayload.subject}" has been logged.`
      );
      return entry;
    },
    [pushNotification, user]
  );

  const updateFeedbackStatus = useCallback((fbId, status) => {
    setStore((prev) => ({
      ...prev,
      feedback: prev.feedback.map((f) => (f.id === fbId ? { ...f, status } : f)),
    }));
    if (isFirebaseConfigured) {
      dataService.updateDocument(COLLECTIONS.FEEDBACK, fbId, { status }).catch(() => {});
    }
  }, []);

  const markNotificationRead = useCallback((id) => {
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
    if (isFirebaseConfigured) {
      dataService.updateDocument(COLLECTIONS.NOTIFICATIONS, id, { read: true }).catch(() => {});
    }
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setStore((prev) => {
      if (isFirebaseConfigured) {
        prev.notifications
          .filter((n) => !n.read)
          .forEach((n) => {
            dataService.updateDocument(COLLECTIONS.NOTIFICATIONS, n.id, { read: true }).catch(() => {});
          });
      }
      return {
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      };
    });
  }, []);

  const addExamRule = useCallback((rule) => {
    const entry = { id: `RULE-${Date.now().toString().slice(-3)}`, ...rule };
    setStore((prev) => ({
      ...prev,
      examRules: [entry, ...prev.examRules],
    }));
    if (isFirebaseConfigured) {
      dataService.setDocument(COLLECTIONS.EXAM_RULES, entry.id, entry).catch(() => {});
    }
  }, []);

  const adminAddUser = useCallback(
    ({ name, email, phone, role, city }, actorName = 'Administrator') => {
      const id = `usr-${Date.now().toString().slice(-5)}`;
      const newUser = {
        id,
        name: name.trim(),
        email: email.trim(),
        phone: phone?.trim() || '+91 90000 00000',
        role,
        city: city?.trim() || 'Hyderabad',
        preferredLanguage: 'English',
        accountStatus: 'Active',
        profileCompleted: true,
        emailVerified: true,
      };
      setStore((prev) => {
        const nextVols =
          role === 'volunteer'
            ? [
                {
                  id: `vol-prof-${Date.now().toString().slice(-4)}`,
                  userId: id,
                  name: newUser.name,
                  initials: newUser.name
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase(),
                  verificationStatus: 'Pending',
                  qualifications: 'Added by Administrator — Pending document verification',
                  skills: ['Everyday Assistance'],
                  languages: ['English'],
                  serviceLocations: [newUser.city],
                  approxDistanceKm: 3.0,
                  availabilitySummary: 'Flexible',
                  completedCount: 0,
                  documentsSubmitted: [],
                  trainingCompleted: [],
                  protectedContact: { email: newUser.email, phone: newUser.phone },
                  calendarSlots: [],
                },
                ...prev.volunteerProfiles,
              ]
            : prev.volunteerProfiles;
        return {
          ...prev,
          users: [newUser, ...prev.users],
          volunteerProfiles: nextVols,
        };
      });
      if (isFirebaseConfigured) {
        dataService.setDocument(COLLECTIONS.USERS, id, newUser).catch(() => {});
      }
      addAuditLog(actorName, 'admin', 'USER_ADDED_BY_ADMIN', newUser.email, `Role: ${role}`);
      pushNotification('Admin Action', 'User Account Added', `${newUser.name} (${role}) added by Administrator.`);
      return newUser;
    },
    [addAuditLog, pushNotification]
  );

  const adminToggleBlockUser = useCallback(
    (userId, reason = 'Flagged as fake or policy violation', actorName = 'Administrator') => {
      let targetEmail = userId;
      let nextStatus = 'Blocked';
      setStore((prev) => {
        const target = prev.users.find((u) => u.id === userId);
        if (!target) return prev;
        targetEmail = target.email;
        nextStatus = target.accountStatus === 'Blocked' ? 'Active' : 'Blocked';
        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === userId
              ? { ...u, accountStatus: nextStatus, blockReason: nextStatus === 'Blocked' ? reason : '' }
              : u
          ),
          volunteerProfiles: prev.volunteerProfiles.map((v) =>
            v.userId === userId
              ? {
                  ...v,
                  verificationStatus: nextStatus === 'Blocked' ? 'Blocked' : 'Pending',
                }
              : v
          ),
        };
      });
      if (isFirebaseConfigured) {
        dataService
          .updateDocument(COLLECTIONS.USERS, userId, {
            accountStatus: nextStatus,
            blockReason: nextStatus === 'Blocked' ? reason : '',
          })
          .catch(() => {});
      }
      addAuditLog(
        actorName,
        'admin',
        nextStatus === 'Blocked' ? 'USER_BLOCKED' : 'USER_UNBLOCKED',
        targetEmail,
        nextStatus === 'Blocked' ? reason : 'Account unblocked by Administrator'
      );
      pushNotification(
        'Security / Moderation',
        `Account ${nextStatus}`,
        `${targetEmail} was ${nextStatus.toLowerCase()} by Administrator.`
      );
    },
    [addAuditLog, pushNotification]
  );

  const adminRemoveUser = useCallback(
    (userId, actorName = 'Administrator') => {
      let targetEmail = userId;
      setStore((prev) => {
        const target = prev.users.find((u) => u.id === userId);
        if (target) targetEmail = target.email;
        return {
          ...prev,
          users: prev.users.filter((u) => u.id !== userId),
          volunteerProfiles: prev.volunteerProfiles.filter((v) => v.userId !== userId),
        };
      });
      if (isFirebaseConfigured) {
        dataService.deleteDocument(COLLECTIONS.USERS, userId).catch(() => {});
      }
      addAuditLog(actorName, 'admin', 'USER_REMOVED', targetEmail, 'Removed by Administrator');
      pushNotification('Security / Moderation', 'User Removed', `${targetEmail} was removed by Administrator.`);
    },
    [addAuditLog, pushNotification]
  );

  const adminRemoveRequest = useCallback(
    (requestId, actorName = 'Administrator') => {
      setStore((prev) => ({
        ...prev,
        requests: prev.requests.filter((r) => r.id !== requestId),
      }));
      if (isFirebaseConfigured) {
        dataService.deleteDocument(COLLECTIONS.REQUESTS, requestId).catch(() => {});
      }
      addAuditLog(actorName, 'admin', 'REQUEST_REMOVED_BY_ADMIN', requestId, 'Fake or invalid request removed');
    },
    [addAuditLog]
  );

  const uploadDisabilityCertificate = useCallback(
    (certPayload, actorName = 'Need Help User') => {
      const { rawFile, ...restPayload } = certPayload;
      const entry = {
        id: `CERT-${Date.now().toString().slice(-4)}`,
        status: 'Under Review',
        uploadedAt: new Date().toISOString().slice(0, 10),
        ...restPayload,
      };
      setStore((prev) => ({
        ...prev,
        disabilityCertificates: [entry, ...(prev.disabilityCertificates || [])],
      }));

      if (isFirebaseConfigured) {
        (async () => {
          let fileUrl = null;
          if (rawFile) {
            try {
              fileUrl = await dataService.uploadFile(
                `disabilityCertificates/${entry.userId}/${entry.id}_${entry.fileName}`,
                rawFile
              );
            } catch {
              fileUrl = null;
            }
          }
          await dataService.setDocument(COLLECTIONS.DISABILITY_CERTIFICATES, entry.id, {
            ...entry,
            ...(fileUrl ? { fileUrl } : {}),
          });
        })().catch(() => {});
      }

      addAuditLog(
        actorName,
        'beneficiary',
        'DISABILITY_CERT_UPLOADED',
        entry.id,
        `${entry.certificateType} (${entry.fileName})`
      );
      pushNotification(
        'Verification Result',
        'Disability Certificate Uploaded',
        `${entry.certificateType} has been submitted for verification review.`
      );
      return entry;
    },
    [addAuditLog, pushNotification]
  );

  const updateDisabilityCertificateStatus = useCallback(
    (certId, status, actorName = 'Administrator') => {
      setStore((prev) => ({
        ...prev,
        disabilityCertificates: (prev.disabilityCertificates || []).map((c) =>
          c.id === certId ? { ...c, status } : c
        ),
      }));
      if (isFirebaseConfigured) {
        dataService
          .updateDocument(COLLECTIONS.DISABILITY_CERTIFICATES, certId, { status })
          .catch(() => {});
      }
      addAuditLog(actorName, 'admin', `DISABILITY_CERT_${status.toUpperCase()}`, certId, `Certificate marked ${status}`);
      pushNotification(
        'Verification Result',
        `Disability Certificate ${status}`,
        `Certificate ${certId} updated to ${status}.`
      );
    },
    [addAuditLog, pushNotification]
  );

  const removeDisabilityCertificate = useCallback(
    (certId, actorName = 'User') => {
      setStore((prev) => ({
        ...prev,
        disabilityCertificates: (prev.disabilityCertificates || []).filter((c) => c.id !== certId),
      }));
      if (isFirebaseConfigured) {
        dataService.deleteDocument(COLLECTIONS.DISABILITY_CERTIFICATES, certId).catch(() => {});
      }
      addAuditLog(actorName, 'beneficiary', 'DISABILITY_CERT_REMOVED', certId, 'Certificate removed');
    },
    [addAuditLog]
  );

  const resetAllDemoData = useCallback(() => {
    setStore(resetDemoStore());
  }, []);

  return (
    <AppDataContext.Provider
      value={{
        store,
        createRequest,
        updateRequest,
        reviewMatch,
        updateVolunteerProfile,
        addConsent,
        updateConsentStatus,
        addFeedback,
        updateFeedbackStatus,
        markNotificationRead,
        markAllNotificationsRead,
        addExamRule,
        adminAddUser,
        adminToggleBlockUser,
        adminRemoveUser,
        adminRemoveRequest,
        uploadDisabilityCertificate,
        updateDisabilityCertificateStatus,
        removeDisabilityCertificate,
        addAuditLog,
        pushNotification,
        resetAllDemoData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
