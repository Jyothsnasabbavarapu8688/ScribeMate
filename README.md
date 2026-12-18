# ScribeMate Backend (Firebase demo)

## Run it
1. Install once:  npm i -g firebase-tools   (needs Node 20 and Java 11+ for the emulators)
2. cd functions && npm install && npm run build && cd ..
3. Terminal A:  firebase emulators:start
   (keep `cd functions && npm run build:watch` running in Terminal C if you edit code)
4. Terminal B:  node scripts/test-flow.js     <- runs the full demo flow
5. Open http://localhost:4000 to show data in the Emulator UI during your presentation.

## Callable functions (for the frontend person)
All take {data} and need a logged-in user. Role comes from users/{uid}.role.

| Function | Role | Input | Output |
|---|---|---|---|
| registerVolunteer | volunteer | fullName, qualificationLevel, age, languages[], skills[], availableDates[] (YYYY-MM-DD), institutionId? | {ok, status:"pending"} |
| approveVolunteer | admin/institution | volunteerId | {ok} |
| createRequest | beneficiary | category ("exam"/"general"), examId (exam only), date, language, location, skillsNeeded[]? | {requestId} |
| matchVolunteers | beneficiary/admin/institution | requestId | {primaryId, backupId} |
| approveMatch | beneficiary/institution/admin | requestId | {ok} |
| cancelMatch | beneficiary/volunteer/admin | requestId | {outcome: "backup_promoted" or "request_reopened"} |

Request status: pending -> matched -> confirmed (or back to pending on cancel)
Match status: proposed -> confirmed / cancelled

Frontend (web SDK) call example:
  import { getFunctions, httpsCallable, connectFunctionsEmulator } from "firebase/functions";
  const fn = httpsCallable(getFunctions(), "createRequest");
  const res = await fn({ category: "exam", examId: "DEMO-EXAM", date: "2026-12-22", language: "telugu", location: "Kakinada" });

## Notes
- Clients can never write to Firestore directly (see firestore.rules). Everything goes through functions.
- examRules/DEMO-EXAM holds demo numbers. Replace with the real values from the 1 Aug 2025 DEPwD guidelines.
- The examination authority has the final say on scribe eligibility; matching only proposes.
- Notifications are saved as documents in `notifications` (real push/SMS/email is "planned next").
