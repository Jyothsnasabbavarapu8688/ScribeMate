/**
 * ScribeMate Service Layer
 * Integrates Firebase Auth, Cloud Firestore, and Firebase Storage when configured,
 * and falls back transparently to clearly-labeled Demo Mode during tests or offline demos.
 */
import {
  isFirebaseConfigured,
  auth,
  db,
  storage,
  COLLECTIONS,
} from './firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
} from 'firebase/auth';
import {
  collection,
  getDocs,
  runTransaction,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  DEMO_USERS,
  DEMO_VOLUNTEER_PROFILES,
  DEMO_REQUESTS,
  DEMO_MATCHES,
  DEMO_CONSENTS,
  DEMO_EXAM_RULES,
  DEMO_NOTIFICATIONS,
  DEMO_FEEDBACK,
  DEMO_AUDIT_LOGS,
  DEMO_DISABILITY_CERTIFICATES,
} from './demoData';

const STORAGE_KEY = 'scribemate_demo_store_v1';

function loadInitialStore() {
  if (isFirebaseConfigured) {
    return {
      users: [],
      volunteerProfiles: [],
      requests: [],
      matches: [],
      consents: [],
      examRules: [],
      notifications: [],
      feedback: [],
      auditLogs: [],
      disabilityCertificates: [],
    };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore
  }
  return {
    users: DEMO_USERS,
    volunteerProfiles: DEMO_VOLUNTEER_PROFILES,
    requests: DEMO_REQUESTS,
    matches: DEMO_MATCHES,
    consents: DEMO_CONSENTS,
    examRules: DEMO_EXAM_RULES,
    notifications: DEMO_NOTIFICATIONS,
    feedback: DEMO_FEEDBACK,
    auditLogs: DEMO_AUDIT_LOGS,
    disabilityCertificates: DEMO_DISABILITY_CERTIFICATES,
  };
}

export function persistDemoStore(store) {
  if (isFirebaseConfigured) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore
  }
}

export function resetDemoStore() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return loadInitialStore();
}

export { loadInitialStore, isFirebaseConfigured };

function mapFirebaseAuthError(err) {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password is incorrect, or no account exists in Firebase for this email yet. Click Register to create your account first.';
    case 'auth/email-already-in-use':
      return 'This email is already registered in Firebase. Please Sign In instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Please choose at least 8 characters.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in Firebase Console (Authentication → Sign-in method).';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment or use Forgot Password.';
    case 'auth/network-request-failed':
      return 'Could not reach Firebase. Please check your internet connection.';
    case 'permission-denied':
      return 'Firestore permissions blocked this action. Please deploy or publish firestore.rules in Firebase Console (Firestore Database → Rules) for project scribe-mate-f7b5e.';
    default:
      if (err?.message?.includes('Missing or insufficient permissions')) {
        return 'Firestore permissions blocked this action. Please publish firestore.rules in Firebase Console (Firestore Database → Rules) for project scribe-mate-f7b5e.';
      }
      return err?.message || 'Authentication failed.';
  }
}

// A previous signup may have saved the user before the helper write failed.
async function ensureVolunteerProfile(userDoc) {
  const ref = doc(db, COLLECTIONS.VOLUNTEER_PROFILES, userDoc.uid);
  await runTransaction(db, async (transaction) => {
    if ((await transaction.get(ref)).exists()) return;
    transaction.set(ref, {
      userId: userDoc.uid,
      name: userDoc.name,
      initials: userDoc.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      verificationStatus: 'Pending',
      qualifications: 'Pending credential upload',
      skills: ['Everyday Assistance'],
      languages: ['English'],
      serviceLocations: ['Hyderabad'],
      approxDistanceKm: 3.0,
      availabilitySummary: 'Flexible',
      completedCount: 0,
      protectedContact: { email: userDoc.email, phone: userDoc.phone || '' },
      createdAt: serverTimestamp(),
    });
  });
}

export const authService = {
  async fetchUserProfile(firebaseUser, { allowFallback = true } = {}) {
    if (!db || !firebaseUser) return null;
    const userRef = doc(db, COLLECTIONS.USERS, firebaseUser.uid);
    const snap = await getDoc(userRef).catch((error) => {
      if (error.code !== 'permission-denied') throw error;
      throw new Error('Sign-in succeeded, but Firestore denied access to your user profile. Ask the project administrator to check read access for users/{uid}.');
    });
    if (snap.exists()) {
      const data = snap.data();
      if (data.accountStatus === 'Blocked') {
        await signOut(auth);
        throw new Error('This account has been blocked by an Administrator.');
      }
      if (data.role === 'volunteer') await ensureVolunteerProfile(data);
      return {
        id: firebaseUser.uid,
        ...data,
        emailVerified: firebaseUser.emailVerified,
      };
    }
    if (!allowFallback) return null;
    const fallbackProfile = {
      uid: firebaseUser.uid,
      name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
      email: firebaseUser.email || '',
      role: 'beneficiary',
      city: 'Hyderabad',
      preferredLanguage: 'English',
      accountStatus: 'Active',
      emailVerified: firebaseUser.emailVerified,
      profileCompleted: false,
      createdAt: serverTimestamp(),
    };
    await setDoc(userRef, fallbackProfile).catch((error) => {
      if (error.code !== 'permission-denied') throw error;
      throw new Error('Sign-in succeeded, but your profile is missing and Firestore denied its creation. Ask the project administrator to check create access for users/{uid}.');
    });
    return { id: firebaseUser.uid, ...fallbackProfile };
  },

  async login(email, password) {
    if (isFirebaseConfigured && auth) {
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        return await authService.fetchUserProfile(cred.user);
      } catch (err) {
        throw new Error(mapFirebaseAuthError(err));
      }
    }
    const store = loadInitialStore();
    const found = store.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!found) {
      throw new Error('No demo account matches this email. Try one of the quick role demo sign-in options.');
    }
    if (found.accountStatus === 'Blocked') {
      throw new Error('This account has been blocked by an Administrator.');
    }
    return found;
  },

  async register({ name, email, phone, role, password }) {
    if (role === 'admin') {
      throw new Error('Administrator accounts cannot be created through public registration.');
    }
    if (isFirebaseConfigured && auth && db) {
      let cred;
      try {
        cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      } catch (err) {
        throw new Error(mapFirebaseAuthError(err));
      }
      try {
        await sendEmailVerification(cred.user);
      } catch {
        // Non-fatal if verification email rate-limited
      }
      const userDoc = {
        uid: cred.user.uid,
        name: name.trim(),
        email: email.trim(),
        phone: phone?.trim() || '',
        role,
        city: 'Hyderabad',
        preferredLanguage: 'English',
        accountStatus: 'Active',
        profileCompleted: false,
        emailVerified: false,
        createdAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, COLLECTIONS.USERS, cred.user.uid), userDoc);

        if (role === 'volunteer') await ensureVolunteerProfile(userDoc);
      } catch (err) {
        throw new Error(mapFirebaseAuthError(err));
      }

      return { id: cred.user.uid, ...userDoc };
    }
    const store = loadInitialStore();
    const existing = store.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (existing) {
      throw new Error('An account with this email already exists in Demo Mode.');
    }
    const newUser = {
      id: `usr-${Date.now()}`,
      name,
      email: email.trim(),
      phone: phone || '+91 90000 00999',
      role,
      city: 'Hyderabad',
      preferredLanguage: 'English',
      emailVerified: false,
      profileCompleted: false,
    };
    persistDemoStore({
      ...store,
      users: [newUser, ...store.users],
    });
    return newUser;
  },

  async updateUserProfile(userId, patch) {
    if (isFirebaseConfigured && db && userId) {
      await updateDoc(doc(db, COLLECTIONS.USERS, userId), patch);
    }
  },

  async resendVerificationEmail() {
    if (isFirebaseConfigured && auth?.currentUser) {
      await sendEmailVerification(auth.currentUser);
      return true;
    }
    return false;
  },

  async sendResetLink(email) {
    if (isFirebaseConfigured && auth) {
      try {
        await sendPasswordResetEmail(auth, email.trim());
        return { simulated: false };
      } catch (err) {
        throw new Error(mapFirebaseAuthError(err));
      }
    }
    return { simulated: true, message: `Demo reset link prepared for ${email}.` };
  },

  async logout() {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
  },
};

export const dataService = {
  async fetchCollection(collectionName, filter) {
    if (isFirebaseConfigured && db) {
      const colRef = collection(db, collectionName);
      const q = filter ? query(colRef, where(filter.field, filter.op || '==', filter.value)) : colRef;
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({
        ...(collectionName === COLLECTIONS.VOLUNTEER_PROFILES
          ? { documentsSubmitted: [], trainingCompleted: [], calendarSlots: [] }
          : {}),
        id: d.id,
        ...d.data(),
      }));
    }
    const store = loadInitialStore();
    return store[collectionName] || [];
  },

  async setDocument(collectionName, id, payload, options = {}) {
    if (isFirebaseConfigured && db) {
      const { id: _ignoreId, ...cleanPayload } = payload;
      await setDoc(doc(db, collectionName, id), {
        ...cleanPayload,
        ...(options.omitTimestamps
          ? {}
          : {
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            }),
      });
    }
    return id;
  },

  async createDocument(collectionName, payload) {
    if (isFirebaseConfigured && db) {
      const refDoc = await addDoc(collection(db, collectionName), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      return refDoc.id;
    }
    return null;
  },

  async updateDocument(collectionName, id, patch) {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, collectionName, id), patch);
    }
    return true;
  },

  async deleteDocument(collectionName, id) {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, collectionName, id));
    }
    return true;
  },

  async uploadFile(path, file) {
    if (isFirebaseConfigured && storage && file) {
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, file);
      return await getDownloadURL(storageRef);
    }
    return null;
  },
};
