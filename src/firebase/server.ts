'use server';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp as initializeServerApp, getApp as getServerApp, getApps as getServerApps, type FirebaseApp as FirebaseServerApp } from 'firebase-admin/app';
import { getAuth as getServerAuth } from 'firebase-admin/auth';
import { getFirestore as getServerFirestore } from 'firebase-admin/firestore';

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeServerFirebase() {
  if (!getServerApps().length) {
    const app = initializeServerApp({
        credential: {
            projectId: firebaseConfig.projectId,
            privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n') || '',
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
        },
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
