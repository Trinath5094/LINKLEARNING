
import { firebaseConfig } from '@/firebase/config';
import { initializeApp as initializeServerApp, getApp as getServerApp, getApps as getServerApps, type FirebaseApp as FirebaseServerApp, cert } from 'firebase-admin/app';
import { getAuth as getServerAuth } from 'firebase-admin/auth';
import { getFirestore as getServerFirestore } from 'firebase-admin/firestore';

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeServerFirebase() {
  if (!getServerApps().length) {
    const app = initializeServerApp({
        credential: cert({
            project_id: firebaseConfig.projectId,
            private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n') || '',
            client_email: process.env.FIREBASE_CLIENT_EMAIL || '',
        }),
    });
    return getSdks(app);
  }

  return getSdks(getServerApp());
}

export function getSdks(app: FirebaseServerApp) {
  return {
    firebaseApp: app,
    auth: getServerAuth(app),
    firestore: getServerFirestore(app),
  };
}
