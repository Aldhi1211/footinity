import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { UserProfile } from '../types/auth';

export const login = async (email: string, password: string): Promise<void> => {
  await auth().signInWithEmailAndPassword(email, password);
};

export const register = async (
  name: string,
  email: string,
  password: string
): Promise<void> => {
  const credential = await auth().createUserWithEmailAndPassword(email, password);
  const { uid } = credential.user;

  const profile: UserProfile = {
    uid,
    name,
    email,
    photoUrl: '',
    createdAt: firestore.Timestamp.now(),
  };

  await firestore().collection('users').doc(uid).set(profile);
};

export const logout = async (): Promise<void> => {
  await auth().signOut();
};

export const sendPasswordReset = async (email: string): Promise<void> => {
  await auth().sendPasswordResetEmail(email);
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const doc = await firestore().collection('users').doc(uid).get();
  if (!doc.exists) return null;
  return doc.data() as UserProfile;
};

export const updateUserProfile = async (
  uid: string,
  data: Partial<Pick<UserProfile, 'name' | 'photoUrl'>>,
): Promise<void> => {
  await firestore().collection('users').doc(uid).update(data);
};

export const getUserProfiles = async (uids: string[]): Promise<Record<string, UserProfile>> => {
  const validUids = uids.filter(uid => !!uid);
  if (validUids.length === 0) return {};
  const map: Record<string, UserProfile> = {};

  await Promise.all(
    validUids.map(async uid => {
      try {
        const doc = await firestore().collection('users').doc(uid).get();
        if (doc.exists) map[uid] = doc.data() as UserProfile;
      } catch { /* skip this uid */ }
    })
  );

  return map;
};
