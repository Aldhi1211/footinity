import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { Portal, Dialog } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { MainStackParamList } from '../../navigation/MainStack';
import { useAgendaById } from '../../hooks/useAgenda';
import { createTeams, resetTeams, subscribeTeams } from '../../services/teamService';
import { subscribeMatches } from '../../services/matchService';
import { subscribeManualPlayers } from '../../services/manualPlayerService';
import { getUserProfiles } from '../../services/authService';
import { calculateStandings } from '../../utils/calculateStandings';
import TeamCard from '../../components/TeamCard';
import MatchCard from '../../components/MatchCard';
import StandingsTable from '../../components/StandingsTable';
import { Team, Match } from '../../types/match';
import { UserProfile } from '../../types/auth';
import { CATEGORY_CONFIG } from '../../types/agenda';
import { K } from '../../theme/colors';

const BLUE = '#3B82F6';

type Props = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'ManageAgenda'>;
  route: RouteProp<MainStackParamList, 'ManageAgenda'>;
};

const ManageAgendaScreen: React.FC<Props> = ({ navigation, route }) => {
  const { agendaId } = route.params;
  const { agenda, loading: agendaLoading } = useAgendaById(agendaId);
  const currentUser = auth().currentUser!;

  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [userMap, setUserMap] = useState<Record<string, UserProfile>>({});
  const [manualPlayers, setManualPlayers] = useState<{ id: string; name: string }[]>([]);
  const [generatingTeams, setGeneratingTeams] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [confirmMode, setConfirmMode] = useState<'generate' | 'rerandomize'>('generate');
  const [snackMsg, setSnackMsg] = useState('');
  const snackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (snackTimer.current) clearTimeout(snackTimer.current); }, []);

  useEffect(() => {
    const unsubTeams = subscribeTeams(agendaId, setTeams);
    const unsubMatches = subscribeMatches(agendaId, setMatches);
    const unsubManual = subscribeManualPlayers(agendaId, players =>
      setManualPlayers(players.map(p => ({ id: p.id, name: p.name })))
    );
    return () => { unsubTeams(); unsubMatches(); unsubManual(); };
  }, [agendaId]);

  useEffect(() => {
    if (!agenda) return;
    getUserProfiles(agenda.participants).then(setUserMap).catch(() => {});
  }, [agenda?.participants.join(',')]);

  const standings = useMemo(() => calculateStandings(matches), [matches]);

  const nameMap = useMemo(() => {
    const map: Record<string, string> = {};
    Object.entries(userMap).forEach(([uid, profile]) => {
      const name = profile?.name || profile?.email?.split('@')[0];
      if (name) map[uid] = name;
    });
    manualPlayers.forEach(p => { if (p?.name) map[p.id] = p.name; });
    return map;
  }, [userMap, manualPlayers]);

  const showSnack = (msg: string) => {
    if (snackTimer.current) clearTimeout(snackTimer.current);
    setSnackMsg(msg);
    snackTimer.current = setTimeout(() => setSnackMsg(''), 3000);
  };

  const handleConfirm = async () => {
    if (!agenda) return;
    setConfirmVisible(false);
    setGeneratingTeams(true);
    try {
      if (confirmMode === 'rerandomize') await resetTeams(agendaId);
      const allPlayerIds = [...agenda.participants, ...manualPlayers.map(p => p.id)];
      await createTeams(agendaId, allPlayerIds, agenda.category, agenda.title);
      showSnack(confirmMode === 'rerandomize' ? 'Tim berhasil diacak ulang!' : 'Tim berhasil dibagi dan jadwal dibuat!');
    } catch {
      showSnack(confirmMode === 'rerandomize' ? 'Gagal mengacak ulang tim. Coba lagi.' : 'Gagal membagi tim. Coba lagi.');
    } finally {
      setGeneratingTeams(false);
    }
  };

  if (agendaLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={K.green} />
      </View>
    );
  }

  if (!agenda) {
    return (
      <View style={styles.center}>
        <Icon name="calendar-remove-outline" size={48} color={K.textMuted} />
        <Text style={styles.notFoundText}>Agenda tidak ditemukan.</Text>
      </View>
    );
  }

  const manualCount = manualPlayers.length;
  const participantCount = agenda.participants.length + manualCount;
  const filledPct = Math.min(participantCount / agenda.maxParticipants, 1);
  const playersPerTeam = CATEGORY_CONFIG[agenda.category ?? 'futsal'].playersPerTeam;
  const minPlayers = playersPerTeam * 2;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Icon name="chevron-left" size={20} color={K.textSecondary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Kelola Agenda</Text>
            <Text style={styles.headerSub} numberOfLines={1}>{agenda.title}</Text>
          </View>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation.navigate('EditAgenda', { agendaId })}
          >
            <Icon name="pencil-outline" size={15} color={K.green} />
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* ── Stats card ── */}
        <View style={styles.statsCard}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Icon name="map-marker-outline" size={14} color={K.textMuted} />
              <Text style={styles.statText} numberOfLines={1}>{agenda.location}</Text>
            </View>
            <View style={styles.statDot} />
            <View style={styles.statItem}>
              <Icon name="account-group-outline" size={14} color={K.textMuted} />
              <Text style={styles.statText}>{participantCount}/{agenda.maxParticipants} peserta</Text>
            </View>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${filledPct * 100}%` as any }]} />
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressLabelLeft}>{participantCount} bergabung</Text>
            <Text style={styles.progressLabelRight}>{agenda.maxParticipants - participantCount} slot tersisa</Text>
          </View>
        </View>

        {/* ── Quick actions ── */}
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('ManualPlayers', { agendaId })}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIcon, { backgroundColor: K.green + '20' }]}>
              <Icon name="account-plus-outline" size={20} color={K.green} />
            </View>
            <Text style={styles.actionTitle}>Peserta Manual</Text>
            <Text style={styles.actionSub}>{manualCount} ditambahkan</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('EditAgenda', { agendaId })}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIcon, { backgroundColor: BLUE + '20' }]}>
              <Icon name="pencil-outline" size={20} color="#3B82F6" />
            </View>
            <Text style={styles.actionTitle}>Edit Detail</Text>
            <Text style={styles.actionSub}>Ubah info agenda</Text>
          </TouchableOpacity>
        </View>

        {/* ── Pembagian Tim ── */}
        {teams.length === 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="soccer" size={16} color={K.green} />
              <Text style={styles.sectionTitle}>Pembagian Tim</Text>
            </View>
            {participantCount < minPlayers ? (
              <View style={styles.infoCard}>
                <Icon name="information-outline" size={20} color={K.amber} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoTitle}>Peserta belum cukup</Text>
                  <Text style={styles.infoDesc}>
                    Butuh minimal {minPlayers} peserta ({playersPerTeam} per tim). Saat ini {participantCount} peserta.
                  </Text>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.generateBtn, generatingTeams && { opacity: 0.6 }]}
                onPress={() => { setConfirmMode('generate'); setConfirmVisible(true); }}
                disabled={generatingTeams}
                activeOpacity={0.8}
              >
                {generatingTeams ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Icon name="shuffle-variant" size={18} color="#fff" />
                )}
                <Text style={styles.generateBtnText}>
                  {generatingTeams ? 'Membagi Tim...' : `Bagi Tim (${participantCount} peserta)`}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* ── Tim ── */}
        {teams.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="account-group-outline" size={16} color={K.green} />
              <Text style={styles.sectionTitle}>Tim</Text>
              <View style={styles.sectionBadge}>
                <Text style={styles.sectionBadgeText}>{teams.length} tim</Text>
              </View>
              <TouchableOpacity
                style={styles.reshuffleBtn}
                onPress={() => { setConfirmMode('rerandomize'); setConfirmVisible(true); }}
                disabled={generatingTeams}
                activeOpacity={0.75}
              >
                <Icon name="shuffle-variant" size={13} color={K.amber} />
                <Text style={styles.reshuffleBtnText}>Acak Ulang</Text>
              </TouchableOpacity>
            </View>
            {[...teams]
              .sort((a, b) => a.teamId.localeCompare(b.teamId))
              .map(team => (
                <TeamCard key={team.teamId} team={team} nameMap={nameMap} />
              ))}
          </View>
        )}

        {/* ── Jadwal ── */}
        {matches.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="calendar-clock" size={16} color={K.amber} />
              <Text style={styles.sectionTitle}>Jadwal Pertandingan</Text>
              <View style={[styles.sectionBadge, { backgroundColor: K.amber + '20' }]}>
                <Text style={[styles.sectionBadgeText, { color: K.amber }]}>{matches.length} match</Text>
              </View>
            </View>
            {matches.map(match => (
              <MatchCard
                key={match.id}
                match={match}
                onPress={() => navigation.navigate('MatchDetail', { agendaId, matchId: match.id })}
              />
            ))}
          </View>
        )}

        {/* ── Klasemen ── */}
        {standings.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="trophy-outline" size={16} color="#F59E0B" />
              <Text style={styles.sectionTitle}>Klasemen</Text>
            </View>
            <View style={styles.tableContainer}>
              <StandingsTable standings={standings} />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Snackbar custom */}
      {!!snackMsg && (
        <View style={styles.snackbar}>
          <Icon name="check-circle-outline" size={16} color={K.green} />
          <Text style={styles.snackText}>{snackMsg}</Text>
        </View>
      )}

      {/* Confirm dialog */}
      <Portal>
        <Dialog
          visible={confirmVisible}
          onDismiss={() => setConfirmVisible(false)}
          style={styles.dialog}
        >
          <Dialog.Title style={styles.dialogTitle}>
            {confirmMode === 'rerandomize' ? 'Acak Ulang Tim?' : 'Konfirmasi Pembagian Tim'}
          </Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogBody}>
              {confirmMode === 'rerandomize'
                ? `Tim dan jadwal yang sudah ada akan dihapus, lalu ${participantCount} peserta diacak ulang menjadi tim baru.`
                : `Bagi ${participantCount} peserta menjadi beberapa tim (${playersPerTeam} pemain per tim) secara acak dan buat jadwal round-robin?`}
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <TouchableOpacity
              style={styles.dialogBtnCancel}
              onPress={() => setConfirmVisible(false)}
            >
              <Text style={styles.dialogBtnCancelText}>Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.dialogBtnConfirm,
                confirmMode === 'rerandomize' && { backgroundColor: K.amber },
              ]}
              onPress={handleConfirm}
            >
              <Text style={styles.dialogBtnConfirmText}>
                {confirmMode === 'rerandomize' ? 'Acak Ulang' : 'Bagi Tim'}
              </Text>
            </TouchableOpacity>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: K.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: K.bg },
  notFoundText: { fontSize: 14, color: K.textSecondary },
  container: { paddingBottom: 48 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: K.border,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: K.surface2, borderWidth: 1, borderColor: K.border,
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: K.textPrimary },
  headerSub: { fontSize: 11, color: K.textMuted, marginTop: 1 },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: K.green + '18', borderRadius: 20,
    borderWidth: 1, borderColor: K.green + '40',
    paddingHorizontal: 12, paddingVertical: 7,
  },
  editBtnText: { fontSize: 12, fontWeight: '600', color: K.green },

  // Stats card
  statsCard: {
    margin: 16,
    backgroundColor: K.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: K.border,
    gap: 10,
  },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 },
  statText: { fontSize: 12, color: K.textSecondary, flex: 1 },
  statDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: K.textMuted },
  progressTrack: {
    height: 6, backgroundColor: K.surface3, borderRadius: 3, overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: K.green, borderRadius: 3 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabelLeft: { fontSize: 10, color: K.green, fontWeight: '600' },
  progressLabelRight: { fontSize: 10, color: K.textMuted },

  // Action grid
  actionGrid: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  actionCard: {
    flex: 1,
    backgroundColor: K.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: K.border,
    gap: 6,
  },
  actionIcon: {
    width: 40, height: 40, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 2,
  },
  actionTitle: { fontSize: 13, fontWeight: '700', color: K.textPrimary },
  actionSub: { fontSize: 11, color: K.textMuted },

  // Section
  section: { marginTop: 20, paddingHorizontal: 16, gap: 10 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: K.textPrimary, flex: 1 },
  sectionBadge: {
    backgroundColor: K.green + '20', borderRadius: 20,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  sectionBadgeText: { fontSize: 10, fontWeight: '700', color: K.green },
  reshuffleBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: K.amber + '18', borderRadius: 20,
    borderWidth: 1, borderColor: K.amber + '40',
    paddingHorizontal: 10, paddingVertical: 5,
    marginLeft: 6,
  },
  reshuffleBtnText: { fontSize: 11, fontWeight: '600', color: K.amber },

  // Info card
  infoCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    backgroundColor: K.amber + '15',
    borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: K.amber + '30',
  },
  infoTitle: { fontSize: 13, fontWeight: '700', color: K.amber, marginBottom: 2 },
  infoDesc: { fontSize: 12, color: K.textSecondary, lineHeight: 18 },

  // Generate button
  generateBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: K.green, borderRadius: 14,
    paddingVertical: 15,
    shadowColor: K.green, shadowOpacity: 0.35,
    shadowRadius: 8, shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  generateBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },

  tableContainer: { borderRadius: 12, overflow: 'hidden' },

  // Snackbar
  snackbar: {
    position: 'absolute', bottom: 24, left: 20, right: 20,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: K.surface2, borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 12,
    borderWidth: 1, borderColor: K.green + '40',
    elevation: 8,
  },
  snackText: { fontSize: 13, color: K.textPrimary, flex: 1 },

  // Dialog
  dialog: { backgroundColor: K.surface, borderRadius: 16 },
  dialogTitle: { color: K.textPrimary, fontWeight: '700' },
  dialogBody: { fontSize: 13, color: K.textSecondary, lineHeight: 20 },
  dialogBtnCancel: { paddingHorizontal: 16, paddingVertical: 8 },
  dialogBtnCancelText: { fontSize: 14, color: K.textSecondary },
  dialogBtnConfirm: {
    backgroundColor: K.green, borderRadius: 10,
    paddingHorizontal: 16, paddingVertical: 8, marginLeft: 8,
  },
  dialogBtnConfirmText: { fontSize: 14, fontWeight: '700', color: '#fff' },
});

export default ManageAgendaScreen;
