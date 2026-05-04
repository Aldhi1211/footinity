import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import uuid from 'react-native-uuid';
import { Agenda, AgendaCategory } from '../types/agenda';
import { createNotification } from './notificationService';
import { getUserProfile } from './authService';

export const createAgenda = async (
  data: Omit<Agenda, 'id' | 'participants' | 'createdAt'>
): Promise<string> => {
  const id = uuid.v4() as string;
  const agenda: Agenda = {
    ...data,
    id,
    participants: [data.creatorId],
    createdAt: firestore.Timestamp.now(),
  };
  await firestore().collection('agendas').doc(id).set(agenda);
  return id;
};

export const subscribePublicAgendas = (
  callback: (agendas: Agenda[]) => void
): (() => void) => {
  return firestore()
    .collection('agendas')
    .where('visibility', '==', 'public')
    .onSnapshot(
      snapshot => {
        const agendas = snapshot.docs
          .map(doc => doc.data() as Agenda)
          .sort((a, b) => b.date.toMillis() - a.date.toMillis());
        callback(agendas);
      },
      error => {
        console.error('subscribePublicAgendas error:', error.message);
        callback([]);
      }
    );
};

export const subscribeMyAgendas = (
  uid: string,
  callback: (agendas: Agenda[]) => void
): (() => void) => {
  return firestore()
    .collection('agendas')
    .where('creatorId', '==', uid)
    .onSnapshot(
      snapshot => {
        const agendas = snapshot.docs
          .map(doc => doc.data() as Agenda)
          .sort((a, b) => b.date.toMillis() - a.date.toMillis());
        callback(agendas);
      },
      error => {
        console.error('subscribeMyAgendas error:', error.message);
        callback([]);
      }
    );
};

export const subscribeJoinedAgendas = (
  uid: string,
  callback: (agendas: Agenda[]) => void
): (() => void) => {
  return firestore()
    .collection('agendas')
    .where('participants', 'array-contains', uid)
    .onSnapshot(
      snapshot => {
        const agendas = snapshot.docs
          .map(doc => doc.data() as Agenda)
          .sort((a, b) => b.date.toMillis() - a.date.toMillis());
        callback(agendas);
      },
      error => {
        console.error('subscribeJoinedAgendas error:', error.message);
        callback([]);
      }
    );
};

export const subscribeAgendaById = (
  agendaId: string,
  callback: (agenda: Agenda | null) => void
): (() => void) => {
  return firestore()
    .collection('agendas')
    .doc(agendaId)
    .onSnapshot(doc => {
      if (!doc.exists) { callback(null); return; }
      callback(doc.data() as Agenda);
    });
};

export const joinAgenda = async (agendaId: string, uid: string): Promise<void> => {
  // Ambil data agenda & profil user secara paralel
  const [agendaDoc, joinerProfile] = await Promise.all([
    firestore().collection('agendas').doc(agendaId).get(),
    getUserProfile(uid),
  ]);

  await firestore()
    .collection('agendas')
    .doc(agendaId)
    .update({ participants: firestore.FieldValue.arrayUnion(uid) });

  if (!agendaDoc.exists) return;
  const agenda = agendaDoc.data() as Agenda;
  const joinerName = joinerProfile?.name ?? 'Seseorang';

  // Notif ke creator: ada orang yang join
  if (agenda.creatorId !== uid) {
    await createNotification({
      userId: agenda.creatorId,
      type: 'join',
      title: `${joinerName} bergabung ke agenda kamu`,
      body: agenda.title,
      agendaId,
    });
  }

  // Notif ke diri sendiri: berhasil join
  await createNotification({
    userId: uid,
    type: 'invited',
    title: 'Kamu bergabung ke agenda baru',
    body: agenda.title,
    agendaId,
  });
};

export const leaveAgenda = async (agendaId: string, uid: string): Promise<void> => {
  await firestore()
    .collection('agendas')
    .doc(agendaId)
    .update({ participants: firestore.FieldValue.arrayRemove(uid) });
};

export const updateAgenda = async (
  agendaId: string,
  data: Partial<Pick<Agenda, 'title' | 'location' | 'date' | 'time' | 'timeEnd' | 'visibility' | 'maxParticipants' | 'category'>>
): Promise<void> => {
  await firestore().collection('agendas').doc(agendaId).update(data);
};
