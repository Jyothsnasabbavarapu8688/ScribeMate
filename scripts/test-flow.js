// Seeds data and runs the whole flow against the emulators.
// Run AFTER: firebase emulators:start   (and npm run build in /functions)
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
const path = require("path");
const fromFunctions = (m) => require(require.resolve(m, { paths: [path.join(__dirname, "..", "functions")] }));
const { initializeApp } = fromFunctions("firebase-admin/app");
const { getFirestore } = fromFunctions("firebase-admin/firestore");
const PROJECT = "scribemate-demo";
initializeApp({ projectId: PROJECT });
const db = getFirestore();

async function signUp(email) {
  const r = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "password123", returnSecureToken: true }),
  });
  const j = await r.json();
  return { uid: j.localId, token: j.idToken };
}
async function call(name, token, data) {
  const r = await fetch(`http://127.0.0.1:5001/${PROJECT}/us-central1/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ data }),
  });
  const j = await r.json();
  if (j.error) throw new Error(`${name}: ${JSON.stringify(j.error)}`);
  return j.result;
}
const step = (t) => console.log("\n== " + t);

(async () => {
  const stamp = Date.now();
  const admin = await signUp(`admin${stamp}@t.com`);
  const ben = await signUp(`ben${stamp}@t.com`);
  const ravi = await signUp(`ravi${stamp}@t.com`);
  const anu = await signUp(`anu${stamp}@t.com`);
  const kiran = await signUp(`kiran${stamp}@t.com`);

  for (const [u, role] of [[admin, "admin"], [ben, "beneficiary"], [ravi, "volunteer"], [anu, "volunteer"], [kiran, "volunteer"]])
    await db.doc(`users/${u.uid}`).set({ role });

  // DEMO rule: replace the numbers with the real values from the DEPwD guidelines
  await db.doc("examRules/DEMO-EXAM").set({
    name: "Demo Exam", maxQualificationLevel: 12, minAge: 18, requireLanguageMatch: true, backupAllowed: true,
  });

  const date = "2026-12-22";
  step("Register volunteers");
  await call("registerVolunteer", ravi.token, { fullName: "Ravi", qualificationLevel: 10, age: 20, languages: ["telugu", "english"], availableDates: [date] });
  await call("registerVolunteer", anu.token, { fullName: "Anu", qualificationLevel: 12, age: 21, languages: ["telugu"], availableDates: [date] });
  await call("registerVolunteer", kiran.token, { fullName: "Kiran", qualificationLevel: 15, age: 25, languages: ["telugu"], availableDates: [date] });

  step("Admin verifies all three");
  for (const v of [ravi, anu, kiran]) await call("approveVolunteer", admin.token, { volunteerId: v.uid });

  step("Beneficiary creates exam request");
  const { requestId } = await call("createRequest", ben.token, { category: "exam", examId: "DEMO-EXAM", date, language: "telugu", location: "Kakinada" });
  console.log({ requestId });

  step("Match (Kiran should be excluded: qualification too high)");
  const m = await call("matchVolunteers", ben.token, { requestId });
  console.log(m, "ravi=", ravi.uid, "anu=", anu.uid);

  step("Approve match");
  console.log(await call("approveMatch", ben.token, { requestId }));

  step("Primary cancels -> backup promoted");
  const primaryToken = m.primaryId === ravi.uid ? ravi.token : anu.token;
  console.log(await call("cancelMatch", primaryToken, { requestId }));

  step("New primary cancels -> no backup -> request reopened");
  const newPrimaryToken = m.backupId === ravi.uid ? ravi.token : anu.token;
  console.log(await call("cancelMatch", newPrimaryToken, { requestId }));

  const final = (await db.doc(`requests/${requestId}`).get()).data();
  console.log("\nFinal request status:", final.status);
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
