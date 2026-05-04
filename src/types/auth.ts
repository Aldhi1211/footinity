import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoUrl: string;
  createdAt: FirebaseFirestoreTypes.Timestamp;
}
