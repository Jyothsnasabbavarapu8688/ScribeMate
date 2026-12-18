import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue, Transaction } from "firebase-admin/firestore";
import { onCall, HttpsError, CallableRequest } from "firebase-functions/v2/https";
import { checkEligibility, scoreVolunteer, ExamRule, VolunteerProfile, AssistRequest } from "./eligibility";

initializeApp();
const db = getFirestore();

type Role = "beneficiary" | "caregiver" | "volunteer" | "institution" | "admin";

// ---------- helpers ----------
async function requireRole(req: CallableRequest, roles: Role[]) {
  if (!req.auth) throw new HttpsError("unauthenticated", "Please log in");
  const snap = await db.doc(`users/${req.auth.uid}`).get();
  const role = snap.data()?.role as Role | undefined;
  if (!role || !roles.includes(role)) throw new HttpsError("permission-denied", "Not allowed for your role");
  return { uid: req.auth.uid, role };
}

function need<T>(v: T | undefined | null, name: string): T {
  if (v === undefined || v === null || (v as unknown) === "") throw new HttpsError("invalid-argument", `${name} is required`);
  return v;
}

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

function notify(tx: Transaction, userId: string, message: string, requestId: string) {
  tx.set(db.collection("notifications").doc(), {
    userId, message, requestId, read: false, createdAt: FieldValue.serverTimestamp(),
  });
}

function audit(tx: Transaction, actorId: string, action: string, targetId: string) {
  tx.set(db.collection("auditLogs").doc(), { actorId, action, targetId, createdAt: FieldValue.serverTimestamp() });
}

// ---------- 1. Volunteer registration & verification ----------
export const registerVolunteer = onCall(async (req) => {
  const { uid } = await requireRole(req, ["volunteer"]);
  const d = req.data;
  const profile = {
    fullName: need<string>(d.fullName, "fullName"),
    qualificationLevel: Number(need(d.qualificationLevel, "qualificationLevel")),
    age: Number(need(d.age, "age")),
    languages: (need<string[]>(d.languages, "languages")).map((l) => l.toLowerCase()),
    skills: d.skills ?? [],
    availableDates: d.availableDates ?? [],
    institutionId: d.institutionId ?? null,
    status: "pending", // only approveVolunteer can change this
    createdAt: FieldValue.serverTimestamp(),
  };
  await db.doc(`volunteerProfiles/${uid}`).set(profile);
  return { ok: true, status: "pending" };
});

export const approveVolunteer = onCall(async (req) => {
  const { uid } = await requireRole(req, ["admin", "institution"]);
  const volunteerId = need<string>(req.data.volunteerId, "volunteerId");
  const ref = db.doc(`volunteerProfiles/${volunteerId}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError("not-found", "Volunteer profile not found");
    tx.update(ref, { status: "verified", verifiedBy: uid });
    audit(tx, uid, "VOLUNTEER_VERIFIED", volunteerId);
    notify(tx, volunteerId, "Your profile has been verified", "");
  });
  return { ok: true };
});

// ---------- 2. Requests ----------
export const createRequest = onCall(async (req) => {
  const { uid } = await requireRole(req, ["beneficiary"]);
  const d = req.data;
  const category = need<string>(d.category, "category");
  if (!["exam", "general"].includes(category)) throw new HttpsError("invalid-argument", "category must be exam or general");
  const date = need<string>(d.date, "date");
  if (!isDate(date)) throw new HttpsError("invalid-argument", "date must be YYYY-MM-DD");
  const examId = d.examId ?? null;
  if (category === "exam") {
    const rule = await db.doc(`examRules/${need<string>(examId, "examId")}`).get();
    if (!rule.exists) throw new HttpsError("not-found", "Unknown examId");
  }
  const ref = await db.collection("requests").add({
    beneficiaryId: uid,
    category,
    examId,
    date,
    language: need<string>(d.language, "language").toLowerCase(),
    location: need<string>(d.location, "location"),
    skillsNeeded: d.skillsNeeded ?? [],
    status: "pending",
    createdAt: FieldValue.serverTimestamp(),
  });
  return { requestId: ref.id };
});

// ---------- 3. Matching: primary + backup, no double booking ----------
export const matchVolunteers = onCall(async (req) => {
  const { uid, role } = await requireRole(req, ["beneficiary", "admin", "institution"]);
  const requestId = need<string>(req.data.requestId, "requestId");
  const reqRef = db.doc(`requests/${requestId}`);

  const reqSnap = await reqRef.get();
  if (!reqSnap.exists) throw new HttpsError("not-found", "Request not found");
  const request = reqSnap.data() as AssistRequest & { beneficiaryId: string; examId: string | null; status: string };
  if (role === "beneficiary" && request.beneficiaryId !== uid) throw new HttpsError("permission-denied", "Not your request");

  let rule: ExamRule | null = null;
  if (request.category === "exam" && request.examId) {
    rule = (await db.doc(`examRules/${request.examId}`).get()).data() as ExamRule;
  }

  // Candidates: verified volunteers, eligible, sorted by score
  const vols = await db.collection("volunteerProfiles").where("status", "==", "verified").get();
  const candidates = vols.docs
    .map((doc) => ({ id: doc.id, p: doc.data() as VolunteerProfile }))
    .filter((c) => checkEligibility(request, c.p, rule).eligible)
    .sort((a, b) => scoreVolunteer(request, b.p) - scoreVolunteer(request, a.p))
    .slice(0, 10);

  if (candidates.length === 0) throw new HttpsError("not-found", "No eligible volunteers found");

  const backupAllowed = request.category === "exam" ? !!rule?.backupAllowed : true;

  const result = await db.runTransaction(async (tx) => {
    const fresh = await tx.get(reqRef);
    if (fresh.data()?.status !== "pending") throw new HttpsError("failed-precondition", "Request is not pending");

    // READS first (transaction rule)
    const bookingRefs = candidates.map((c) => db.doc(`bookings/${c.id}_${request.date}`));
    const bookingSnaps = await Promise.all(bookingRefs.map((r) => tx.get(r)));
    const free = candidates.filter((_, i) => !bookingSnaps[i].exists);
    if (free.length === 0) throw new HttpsError("not-found", "All eligible volunteers are already booked");

    const primary = free[0];
    const backup = backupAllowed && free.length > 1 ? free[1] : null;

    // WRITES
    tx.set(db.doc(`bookings/${primary.id}_${request.date}`), { requestId, volunteerId: primary.id, date: request.date });
    tx.set(db.doc(`matches/${requestId}`), {
      requestId,
      beneficiaryId: request.beneficiaryId,
      primaryId: primary.id,
      backupId: backup?.id ?? null,
      date: request.date,
      status: "proposed",
      createdAt: FieldValue.serverTimestamp(),
    });
    tx.update(reqRef, { status: "matched" });
    notify(tx, primary.id, "You have been matched to a request", requestId);
    notify(tx, request.beneficiaryId, "A volunteer has been proposed. Please approve.", requestId);
    audit(tx, uid, "MATCH_CREATED", requestId);
    return { primaryId: primary.id, backupId: backup?.id ?? null };
  });

  return { ok: true, ...result };
});

// ---------- 4. Approve ----------
// For exams the final decision stays with the exam authority: institution/admin can approve too.
export const approveMatch = onCall(async (req) => {
  const { uid, role } = await requireRole(req, ["beneficiary", "institution", "admin"]);
  const requestId = need<string>(req.data.requestId, "requestId");
  await db.runTransaction(async (tx) => {
    const mRef = db.doc(`matches/${requestId}`);
    const m = await tx.get(mRef);
    if (!m.exists) throw new HttpsError("not-found", "Match not found");
    const match = m.data()!;
    if (role === "beneficiary" && match.beneficiaryId !== uid) throw new HttpsError("permission-denied", "Not your request");
    if (match.status !== "proposed") throw new HttpsError("failed-precondition", "Match is not awaiting approval");
    tx.update(mRef, { status: "confirmed", approvedBy: uid });
    tx.update(db.doc(`requests/${requestId}`), { status: "confirmed" });
    notify(tx, match.primaryId, "Your assignment is confirmed", requestId);
    audit(tx, uid, "MATCH_APPROVED", requestId);
  });
  return { ok: true };
});

// ---------- 5. Cancel: promote backup, or reopen the request ----------
export const cancelMatch = onCall(async (req) => {
  const { uid, role } = await requireRole(req, ["beneficiary", "volunteer", "admin"]);
  const requestId = need<string>(req.data.requestId, "requestId");

  const outcome = await db.runTransaction(async (tx) => {
    const mRef = db.doc(`matches/${requestId}`);
    const rRef = db.doc(`requests/${requestId}`);
    const m = await tx.get(mRef);
    if (!m.exists) throw new HttpsError("not-found", "Match not found");
    const match = m.data()!;
    if (match.status === "cancelled") throw new HttpsError("failed-precondition", "Already cancelled");
    const allowed = role === "admin" || uid === match.beneficiaryId || uid === match.primaryId;
    if (!allowed) throw new HttpsError("permission-denied", "Not allowed to cancel this match");

    const backupBookingRef = match.backupId ? db.doc(`bookings/${match.backupId}_${match.date}`) : null;
    const backupBooking = backupBookingRef ? await tx.get(backupBookingRef) : null;

    // free the old primary's slot
    tx.delete(db.doc(`bookings/${match.primaryId}_${match.date}`));
    notify(tx, match.primaryId, "Your assignment was cancelled", requestId);

    if (match.backupId && backupBookingRef && backupBooking && !backupBooking.exists) {
      // promote backup
      tx.set(backupBookingRef, { requestId, volunteerId: match.backupId, date: match.date });
      tx.update(mRef, { primaryId: match.backupId, backupId: null, promotedFromBackup: true });
      notify(tx, match.backupId, "You are now the primary volunteer", requestId);
      notify(tx, match.beneficiaryId, "Volunteer cancelled; backup volunteer assigned", requestId);
      audit(tx, uid, "BACKUP_PROMOTED", requestId);
      return "backup_promoted";
    }
    // no backup: reopen for matching
    tx.update(mRef, { status: "cancelled" });
    tx.update(rRef, { status: "pending" });
    notify(tx, match.beneficiaryId, "Volunteer cancelled; we are finding a new match", requestId);
    audit(tx, uid, "MATCH_CANCELLED_REOPENED", requestId);
    return "request_reopened";
  });
  return { ok: true, outcome };
});
