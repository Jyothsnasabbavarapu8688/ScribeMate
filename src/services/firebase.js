import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getFunctions } from 'firebase/functions';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

export const isFirebaseConfigured =
  Boolean(firebaseConfig.apiKey && firebaseConfig.projectId) &&
  import.meta.env.VITE_USE_DEMO_MODE !== 'true';

let app = null;
let auth = null;
let db = null;
let storage = null;
let functions = null;
let analytics = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  functions = getFunctions(app);

  if (typeof window !== 'undefined' && firebaseConfig.measurementId) {
    isAnalyticsSupported()
      .then((supported) => {
        if (supported && app) {
          analytics = getAnalytics(app);
        }
      })
      .catch(() => {
        // Ignore analytics initialization errors (e.g., ad blockers or non-browser env)
      });
  }
}

export const COLLECTIONS = {
  USERS: 'users',
  VOLUNTEER_PROFILES: 'volunteerProfiles',
  CONSENTS: 'consents',
  REQUESTS: 'requests',
  MATCHES: 'matches',
  EXAM_RULES: 'examRules',
  NOTIFICATIONS: 'notifications',
  FEEDBACK: 'feedback',
  AUDIT_LOGS: 'auditLogs',
  DISABILITY_CERTIFICATES: 'disabilityCertificates',
};

export { app, auth, db, storage, functions, analytics, firebaseConfig };
