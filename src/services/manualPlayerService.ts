import firestore from '@react-native-firebase/firestore';
import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export interface ManualPlayer {
  id: string;
  name: string;
  position: string;
  addedAt: FirebaseFirestoreTypes.Timestamp;
}

const col = (agendaId: string) =>
  firestore().collection('agendas').doc(agendaId).collection('manualPlayers');

export const addManualPlayer = async (
  agendaId: string,
  name: string,
  position: string,
): Promise<void> => {
  await col(agendaId).add({
    name: name.trim(),
    position,
    addedAt: firestore.FieldValue.serverTimestamp(),
  });
};

export const removeManualPlayer = async (
  agendaId: string,
  playerId: string,
): Promise<void> => {
  await col(agendaId).doc(playerId).delete();
};

export const subscribeManualPlayers = (
  agendaId: string,
  callback: (players: ManualPlayer[]) => void,
): (() => void) => {
  return col(agendaId)
    .orderBy('addedAt', 'asc')
    .onSnapshot(
      snap => {
        if (!snap) { callback([]); return; }
        const players = snap.docs.map(d => ({
          id: d.id,
          ...(d.data() as Omit<ManualPlayer, 'id'>),
        }));
        callback(players);
      },
      () => callback([]),
    );
};
