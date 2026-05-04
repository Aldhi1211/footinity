import { useState, useEffect } from 'react';
import { Agenda } from '../types/agenda';
import {
  subscribePublicAgendas,
  subscribeMyAgendas,
  subscribeJoinedAgendas,
  subscribeAgendaById,
} from '../services/agendaService';

export const usePublicAgendas = () => {
  const [agendas, setAgendas] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribePublicAgendas(data => {
      setAgendas(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  return { agendas, loading, error };
};

export const useMyAgendas = (uid: string) => {
  const [agendas, setAgendas] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) return;
    const unsub = subscribeMyAgendas(uid, data => {
      setAgendas(data);
      setLoading(false);
    });
    return unsub;
  }, [uid]);

  return { agendas, loading };
};

export const useJoinedAgendas = (uid: string) => {
  const [agendas, setAgendas] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) return;
    const unsub = subscribeJoinedAgendas(uid, data => {
      setAgendas(data);
      setLoading(false);
    });
    return unsub;
  }, [uid]);

  return { agendas, loading };
};

export const useAgendaById = (agendaId: string) => {
  const [agenda, setAgenda] = useState<Agenda | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!agendaId) return;
    const unsub = subscribeAgendaById(agendaId, data => {
      setAgenda(data);
      setLoading(false);
    });
    return unsub;
  }, [agendaId]);

  return { agenda, loading };
};
