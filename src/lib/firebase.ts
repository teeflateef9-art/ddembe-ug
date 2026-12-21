import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Note: Firebase web config values are public project identifiers (not secret keys).
// Data access is strictly protected by server-side firestore.rules (default-deny,
// verified email, owner-only isolation) and HTTP referrer restrictions in Google Cloud.
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

/**
 * Throws a sanitized error without exposing user emails, UIDs, or auth tokens
 * into browser console logs or crash reports.
 */
export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const safePath = path ? path.replace(/\/users\/[^/]+/, '/users/[redacted]') : 'unknown';
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : 'operation_failed';
  throw new Error(`Cloud sync ${operationType} failed (${code}) at ${safePath}`);
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}
