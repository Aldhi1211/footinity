import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import auth from '@react-native-firebase/auth';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { MainStackParamList } from '../../navigation/MainStack';
import { useAgendaById } from '../../hooks/useAgenda';
import { joinAgenda, leaveAgenda } from '../../services/agendaService';
import { getUserProfiles } from '../../services/authService';
import { subscribeManualPlayers } from '../../services/manualPlayerService';
import { shareToWhatsApp } from '../../utils/shareWhatsApp';
import { UserProfile } from '../../types/auth';
import { K } from '../../theme/colors';

type Props = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'AgendaDetail'>;
  route: RouteProp<MainStackParamList, 'AgendaDetail'>;
};

function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const colors = ['#22A855', '#F59E0B', '#3B82F6', '#EF4444', '#A855F7'];
  const bg = colors[name.charCodeAt(0) % colors.length];
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <View style={{
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: bg, justifyContent: 'center', alignItems: 'center',
      borderWidth: 2, borderColor: K.surface2,
    }}>
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: size * 0.35 }}>{initials}</Text>
    </View>
  );
}

const AgendaDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { agendaId } = route.params;
  const { agenda, loading } = useAgendaById(agendaId);
  const currentUser = auth().currentUser!;
  const [actionLoading, setActionLoading] = useState(false);
  const [snackMsg, setSnackMsg] = useState('');
  const [participantProfiles, setParticipantProfiles] = useState<Record<string, UserProfile>>({});
  const [activeTab, setActiveTab] = useState<'Info' | 'Tim' | 'Pertandingan'>('Info');
  const [manualCount, setManualCount] = useState(0);
  const snackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (snackTimer.current) clearTimeout(snackTimer.current); }, []);

  useEffect(() => {
    const unsub = subscribeManualPlayers(agendaId, p => setManualCount(p.length));
    return unsub;
  }, [agendaId]);

  const registeredCount = agenda?.participants.length ?? 0;
  const totalCount = registeredCount + manualCount;

  const isJoined = agenda?.participants.includes(currentUser.uid) ?? false;
  const isCreator = agenda?.creatorId === currentUser.uid;
  const isFull = agenda ? totalCount >= agenda.maxParticipants : false;

  useEffect(() => {
    if (!agenda || agenda.participants.length === 0) return;
    getUserProfiles(agenda.participants).then(setParticipantProfiles).catch(() => {});
  }, [agenda?.participants.join(',')]);

  const showSnack = (msg: string) => {
    if (snackTimer.current) clearTimeout(snackTimer.current);
    setSnackMsg(msg);
    snackTimer.current = setTimeout(() => setSnackMsg(''), 3000);
  };

  const handleJoin = async () => {
    if (!agenda) return;
    setActionLoading(true);
    try {
      await joinAgenda(agendaId, currentUser.uid);
      showSnack('Berhasil bergabung!');
    } catch {
      showSnack('Gagal bergabung.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeave = async () => {
    if (!agenda) return;
    setActionLoading(true);
    try {
      await leaveAgenda(agendaId, currentUser.uid);
      showSnack('Kamu keluar dari agenda ini.');
    } catch {
      showSnack('Gagal keluar.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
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

  const date = agenda.date.toDate();
  const dateStr = format(date, 'EEEE, dd MMM yyyy', { locale: localeId });
  const isPublic = agenda.visibility === 'public';
  const filledPct = Math.min(totalCount / agenda.maxParticipants, 1);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          {/* Top row */}
          <View style={styles.heroTopRow}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
              <Icon name="chevron-left" size={22} color={K.textSecondary} />
            </TouchableOpacity>
            <View style={styles.heroActions}>
              {isCreator && (
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => navigation.navigate('ManageAgenda', { agendaId })}
                >
                  <Icon name="cog-outline" size={20} color={K.textSecondary} />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.iconBtn}
                onPress={() => shareToWhatsApp(agenda, totalCount)}
              >
                <Icon name="share-variant-outline" size={20} color={K.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Title */}
          <Text style={styles.agendaTitle}>{agenda.title}</Text>

          {/* Info chips */}
          <View style={styles.chipsRow}>
            <View style={styles.chip}>
              <Icon name="map-marker-outline" size={12} color={K.green} />
              <Text style={styles.chipText}>{agenda.location}</Text>
            </View>
            <View style={styles.chip}>
              <Icon name="calendar" size={12} color={K.amber} />
              <Text style={styles.chipText}>{dateStr}</Text>
            </View>
            <View style={styles.chip}>
              <Icon name="clock-outline" size={12} color='#3B82F6' />
              <Text style={styles.chipText}>
                {agenda.time}{agenda.timeEnd ? `–${agenda.timeEnd}` : ''} WIB
              </Text>
            </View>
            {isPublic && (
              <View style={styles.badgePublic}>
                <Icon name="earth" size={11} color={K.green} />
                <Text style={styles.badgePublicText}>Publik</Text>
              </View>
            )}
          </View>

          {/* Player progress */}
          <View style={styles.progressRow}>
            <Icon name="account-group-outline" size={14} color={K.green} />
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${filledPct * 100}%` }]} />
            </View>
            <Text style={styles.progressLabel}>
              {totalCount}/{agenda.maxParticipants}
            </Text>
          </View>

          {/* CTA join/leave */}
          {!isCreator && (
            <TouchableOpacity
              style={[
                styles.ctaBtn,
                isJoined ? styles.ctaBtnLeave : (isFull ? styles.ctaBtnDisabled : styles.ctaBtnJoin),
              ]}
              onPress={isJoined ? handleLeave : handleJoin}
              disabled={actionLoading || (!isJoined && isFull)}
              activeOpacity={0.8}
            >
              {actionLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Icon
                    name={isJoined ? 'logout' : isFull ? 'account-off-outline' : 'account-plus-outline'}
                    size={16}
                    color="#fff"
                  />
                  <Text style={styles.ctaBtnText}>
                    {isJoined ? 'Keluar Agenda' : isFull ? 'Penuh' : 'Ikut Agenda'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {/* WhatsApp share */}
          <TouchableOpacity
            style={styles.waBtn}
            onPress={() => shareToWhatsApp(agenda, totalCount)}
            activeOpacity={0.8}
          >
            <Icon name="whatsapp" size={18} color="#25D366" />
            <Text style={styles.waBtnText}>Bagikan via WhatsApp</Text>
            <Icon name="chevron-right" size={16} color={K.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {(['Info', 'Tim', 'Pertandingan'] as const).map(tab => (
            <TouchableOpacity
              key={tab}
              style={styles.tab}
              onPress={() => setActiveTab(tab)}
            >
              <Icon
                name={tab === 'Info' ? 'information-outline' : tab === 'Tim' ? 'account-group-outline' : 'soccer-field'}
                size={14}
                color={activeTab === tab ? K.green : K.textMuted}
              />
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab}
              </Text>
              {activeTab === tab && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab content */}
        <View style={styles.tabContent}>

          {/* ── INFO TAB ── */}
          {activeTab === 'Info' && (
            <>
              {/* Peserta */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Peserta ({totalCount}/{agenda.maxParticipants})
                </Text>
                {isCreator && (
                  <TouchableOpacity onPress={() => navigation.navigate('ManageAgenda', { agendaId })}>
                    <Text style={styles.sectionAction}>Kelola</Text>
                  </TouchableOpacity>
                )}
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginBottom: 16 }}
              >
                {agenda.participants.map((uid, i) => {
                  const profile = participantProfiles[uid];
                  const pName = profile?.name ?? 'Pengguna';
                  return (
                    <View key={uid} style={styles.participantItem}>
                      <Avatar name={pName} size={42} />
                      {uid === agenda.creatorId && (
                        <View style={styles.creatorBadge}>
                          <Icon name="star" size={8} color="#fff" />
                        </View>
                      )}
                      <Text style={styles.participantName} numberOfLines={1}>
                        {pName.split(' ')[0]}
                      </Text>
                    </View>
                  );
                })}
              </ScrollView>

              {/* Creator info */}
              <View style={styles.infoCard}>
                <Icon name="account-circle-outline" size={16} color={K.textMuted} />
                <View>
                  <Text style={styles.infoLabel}>Dibuat oleh</Text>
                  <Text style={styles.infoValue}>{agenda.creatorName}</Text>
                </View>
              </View>

              {/* Team split CTA (creator only) */}
              {isCreator && (
                <View style={styles.teamCard}>
                  <View style={styles.teamCardIcon}>
                    <Icon name="lightning-bolt" size={28} color={K.green} />
                  </View>
                  <Text style={styles.teamTitle}>Kelola Tim & Pertandingan</Text>
                  <Text style={styles.teamDesc}>
                    {totalCount} pemain bergabung dari {agenda.maxParticipants} slot.
                  </Text>
                  <TouchableOpacity
                    style={styles.teamBtn}
                    onPress={() => navigation.navigate('ManageAgenda', { agendaId })}
                    activeOpacity={0.8}
                  >
                    <Icon name="lightning-bolt" size={16} color="#fff" />
                    <Text style={styles.teamBtnText}>Kelola Agenda</Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          )}

          {/* ── TIM TAB ── */}
          {activeTab === 'Tim' && (
            <View style={styles.emptyTab}>
              <Icon name="account-group-outline" size={48} color={K.textMuted} />
              <Text style={styles.emptyTabTitle}>Tim belum dibagi</Text>
              <Text style={styles.emptyTabText}>
                Kelola agenda untuk membagi tim secara otomatis.
              </Text>
              {isCreator && (
                <TouchableOpacity
                  style={styles.emptyTabBtn}
                  onPress={() => navigation.navigate('ManageAgenda', { agendaId })}
                >
                  <Icon name="cog-outline" size={15} color="#fff" />
                  <Text style={styles.emptyTabBtnText}>Kelola Sekarang</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* ── PERTANDINGAN TAB ── */}
          {activeTab === 'Pertandingan' && (
            <View style={styles.emptyTab}>
              <Icon name="soccer-field" size={48} color={K.textMuted} />
              <Text style={styles.emptyTabTitle}>Jadwal belum tersedia</Text>
              <Text style={styles.emptyTabText}>
                Jadwal pertandingan muncul setelah tim dibagi.
              </Text>
              {isCreator && (
                <TouchableOpacity
                  style={styles.emptyTabBtn}
                  onPress={() => navigation.navigate('ManageAgenda', { agendaId })}
                >
                  <Icon name="calendar-plus" size={15} color="#fff" />
                  <Text style={styles.emptyTabBtnText}>Bagi Tim Sekarang</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Snackbar */}
      {!!snackMsg && (
        <View style={styles.snackbar}>
          <Icon name="check-circle-outline" size={16} color={K.green} />
          <Text style={styles.snackbarText}>{snackMsg}</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: K.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: K.bg, gap: 12 },
  notFoundText: { color: K.textSecondary, fontSize: 14 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 40 },

  // ── Hero ──
  hero: {
    backgroundColor: K.surface,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: K.border,
    gap: 12,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  heroActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: K.surface2,
    borderWidth: 1,
    borderColor: K.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  agendaTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: K.textPrimary,
    lineHeight: 28,
  },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: K.surface2,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipText: { fontSize: 11, color: K.textSecondary },
  badgePublic: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: K.green + '18',
    borderWidth: 1,
    borderColor: K.green + '35',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  badgePublicText: { fontSize: 11, fontWeight: '600', color: K.green },

  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    backgroundColor: K.surface3,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: K.green,
    borderRadius: 2,
  },
  progressLabel: { fontSize: 11, color: K.green, fontWeight: '600' },

  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 14,
  },
  ctaBtnJoin: {
    backgroundColor: K.green,
    shadowColor: K.green,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  ctaBtnLeave: {
    backgroundColor: K.danger + '18',
    borderWidth: 1.5,
    borderColor: K.danger,
  },
  ctaBtnDisabled: { backgroundColor: K.surface2 },
  ctaBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },

  waBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(37,211,102,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(37,211,102,0.2)',
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  waBtnText: { flex: 1, fontSize: 13, fontWeight: '500', color: K.textPrimary },

  // ── Tabs ──
  tabs: {
    flexDirection: 'row',
    backgroundColor: K.surface,
    borderBottomWidth: 1,
    borderBottomColor: K.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 12,
    position: 'relative',
  },
  tabText: { fontSize: 12, fontWeight: '500', color: K.textMuted },
  tabTextActive: { fontWeight: '700', color: K.green },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: '15%',
    right: '15%',
    height: 2,
    backgroundColor: K.green,
    borderRadius: 1,
  },

  // ── Tab content ──
  tabContent: { padding: 20, gap: 16 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: K.textPrimary },
  sectionAction: { fontSize: 12, fontWeight: '600', color: K.green },

  participantItem: {
    alignItems: 'center',
    gap: 5,
    marginRight: 12,
    position: 'relative',
  },
  creatorBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: K.amber,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: K.surface,
  },
  participantName: {
    fontSize: 10,
    color: K.textSecondary,
    maxWidth: 50,
    textAlign: 'center',
  },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: K.surface,
    borderWidth: 1,
    borderColor: K.border,
    borderRadius: 12,
    padding: 12,
  },
  infoLabel: { fontSize: 11, color: K.textSecondary },
  infoValue: { fontSize: 13, fontWeight: '600', color: K.textPrimary },

  teamCard: {
    backgroundColor: K.surface,
    borderWidth: 1,
    borderColor: K.borderGreen,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  teamCardIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: K.green + '18',
    borderWidth: 1,
    borderColor: K.borderGreen,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  teamTitle: { fontSize: 15, fontWeight: '700', color: K.textPrimary },
  teamDesc: { fontSize: 12, color: K.textSecondary, textAlign: 'center', lineHeight: 18 },
  teamBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: K.green,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginTop: 8,
    width: '100%',
    justifyContent: 'center',
    shadowColor: K.green,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  teamBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },

  emptyTab: { alignItems: 'center', paddingVertical: 40, gap: 10 },
  emptyTabTitle: { fontSize: 15, fontWeight: '700', color: K.textSecondary },
  emptyTabText: {
    fontSize: 12,
    color: K.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 240,
  },
  emptyTabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: K.green,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 20,
    marginTop: 8,
  },
  emptyTabBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },

  snackbar: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: K.surface2,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: K.border,
  },
  snackbarText: { fontSize: 13, color: K.textPrimary, fontWeight: '500', flex: 1 },
});

export default AgendaDetailScreen;
