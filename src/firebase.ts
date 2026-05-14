/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth();
export const googleProvider = new GoogleAuthProvider();

// Test connection as per guidelines
async function testConnection() {
  try {
    // Attempting a read to verify connection. 
    // We use a specific path that we'll later allow or just ignore permission errors here.
    await getDocFromServer(doc(db, '_connection_test_', 'ping'));
  } catch (error) {
    // If it's a permission error, it at least means we reached the server.
    // We only care if the client is offline.
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Firebase connection failed: Client is offline.");
    }
  }
}

testConnection();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const trackEvent = async (eventType: string, metadata: any = {}) => {
  const collectionPath = 'analytics';
  try {
    await addDoc(collection(db, collectionPath), {
      eventType,
      userId: auth.currentUser?.uid || 'anonymous',
      timestamp: serverTimestamp(),
      metadata
    });
  } catch (error) {
    console.error('Failed to track event:', error);
    // Don't throw here to avoid crashing the app on background tasks, 
    // but log it properly for diagnosis.
    try {
      handleFirestoreError(error, OperationType.CREATE, collectionPath);
    } catch (err) {
      // already logged
    }
  }
};
