import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeNavigationProp, useFocusEffect } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import auth from '@react-native-firebase/auth';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { getUserProfile } from '../../services/authService';
import { logout } from '../../services/authService';
import { useMyAgendas } from '../../hooks/useAgenda';
import { UserProfile } from '../../types/auth';
import { K } from '../../theme/colors';
import AgendaCard from '../../components/AgendaCard';
import { MainStackParamList } from '../../navigation/MainStack';
import { BottomTabParamList } from '../../navigation/BottomTabNavigator';

type NavProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'ProfileTab'>,
  NativeStackNavigationProp<MainStackParamList>
>;

interface Props {
  navigation: NavProp;
}

function Avatar({
  name,
  photoUrl,
  size = 80,
}: {
  name: string;
  photoUrl?: string;
  size?: number;
}) {
  const [imgError, setImgError] = useState(false);

  if (photoUrl && !imgError) {
    return (
      <View style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: 'hidden',
        borderWidth: 2.5,
        borderColor: K.green,
      }}>
        <Image
          source={{ uri: photoUrl }}
          style={{ width: size, height: size }}
          onError={() => setImgError(true)}
        />
      </View>
    );
  }

  const colors = ['#22A855', '#F59E0B', '#3B82F6', '#EF4444', '#A855F7'];
  const bg = colors[name.charCodeAt(0) % colors.length];
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <View style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: bg,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2.5,
      borderColor: K.green,
    }}>
      <Text style={{ color: '#fff', fontWeight: '800', fontSize: size * 0.33 }}>{initials}</Text>
    </View>
  );
}

const HISTORY = [
  { match: 'Merah 3–1 Biru', agenda: 'Futsal Sabtu Sore', date: '25 Apr', result: 'Menang', color: K.green },
  { match: 'Hijau 2–2 Kuning', agenda: 'Liga Kantor', date: '18 Apr', result: 'Seri', color: K.amber },
  { match: 'Biru 1–3 Merah', agenda: 'Turnamen RT 05', date: '11 Apr', result: 'Kalah', color: K.danger },
];

const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const currentUser = auth().currentUser!;
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const { agendas: myAgendas } = useMyAgendas(currentUser.uid);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      getUserProfile(currentUser.uid)
        .then(setProfile)
        .catch(() => {})
        .finally(() => setLoading(false));
    }, [currentUser.uid]),
  );

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      setLoggingOut(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={K.green} />
      </View>
    );
  }

  const displayName = profile?.name ?? currentUser.email ?? 'Pengguna';
  const email = profile?.email ?? currentUser.email ?? '';
  const username = '@' + (profile?.name?.toLowerCase().replace(/\s+/g, '') ?? currentUser.uid.slice(0, 8));
  const photoUrl = profile?.photoUrl ?? '';

  const goEditProfile = () =>
    navigation.navigate('EditProfile', {
      initialName: displayName,
      initialPhotoUrl: photoUrl,
    });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile hero */}
        <View style={styles.profileHero}>
          <TouchableOpacity
            style={styles.logoutTopBtn}
            onPress={handleLogout}
            disabled={loggingOut}
            activeOpacity={0.8}
          >
            {loggingOut ? (
              <ActivityIndicator color={K.danger} size="small" />
            ) : (
              <>
                <Icon name="logout" size={13} color={K.danger} />
                <Text style={styles.logoutTopText}>Keluar</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.avatarWrap} onPress={goEditProfile} activeOpacity={0.85}>
            <Avatar name={displayName} photoUrl={photoUrl} size={80} />
            <View style={styles.editDot}>
              <Icon name="pencil" size={10} color="#fff" />
            </View>
          </TouchableOpacity>

          <Text style={styles.displayName}>{displayName}</Text>
          <Text style={styles.username}>{username}</Text>

          <TouchableOpacity style={styles.editProfileBtn} activeOpacity={0.8} onPress={goEditProfile}>
            <Icon name="pencil-outline" size={13} color={K.textSecondary} />
            <Text style={styles.editProfileText}>Edit Profil</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsCard}>
          {[
            { label: 'Agenda', value: myAgendas.length, color: K.green, icon: 'calendar-month-outline' },
            { label: 'Gol', value: '—', color: K.amber, icon: 'soccer' },
            { label: 'Kemenangan', value: '—', color: '#3B82F6', icon: 'trophy-outline' },
          ].map((s, i) => (
            <View key={i} style={[styles.statItem, i < 2 && styles.statBorder]}>
              <View style={[styles.statIconBox, { backgroundColor: s.color + '18' }]}>
                <Icon name={s.icon} size={16} color={s.color} />
              </View>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Agenda Saya */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Agenda Saya</Text>
            <TouchableOpacity style={styles.sectionActionBtn}>
              <Text style={styles.sectionAction}>Semua</Text>
              <Icon name="chevron-right" size={14} color={K.green} />
            </TouchableOpacity>
          </View>

          {myAgendas.length === 0 ? (
            <View style={styles.emptyCard}>
              <Icon name="calendar-blank-outline" size={28} color={K.textMuted} />
              <Text style={styles.emptyText}>Belum ada agenda</Text>
            </View>
          ) : (
            <View style={styles.agendaList}>
              {myAgendas.slice(0, 3).map(item => (
                <AgendaCard
                  key={item.id}
                  agenda={item}
                  onPress={() => navigation.navigate('AgendaDetail', { agendaId: item.id })}
                />
              ))}
            </View>
          )}
        </View>

        {/* Riwayat */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Riwayat</Text>
            <TouchableOpacity style={styles.sectionActionBtn}>
              <Text style={styles.sectionAction}>Semua</Text>
              <Icon name="chevron-right" size={14} color={K.green} />
            </TouchableOpacity>
          </View>

          <View style={styles.historyList}>
            {HISTORY.map((r, i) => (
              <View key={i} style={styles.historyItem}>
                <View style={[styles.historyIconBox, { backgroundColor: r.color + '18' }]}>
                  <Icon name="soccer" size={18} color={r.color} />
                </View>
                <View style={styles.historyBody}>
                  <Text style={styles.historyMatch}>{r.match}</Text>
                  <Text style={styles.historyAgenda}>{r.agenda} · {r.date}</Text>
                </View>
                <View style={[styles.resultBadge, { backgroundColor: r.color + '20', borderColor: r.color + '35' }]}>
                  <Text style={[styles.resultBadgeText, { color: r.color }]}>{r.result}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: K.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: K.bg },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 80 },

  profileHero: {
    backgroundColor: K.surface,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: K.border,
    gap: 6,
  },
  logoutTopBtn: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: K.danger + '18',
    borderWidth: 1,
    borderColor: K.danger + '25',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 8,
    minWidth: 70,
    justifyContent: 'center',
  },
  logoutTopText: { fontSize: 12, fontWeight: '600', color: K.danger },

  avatarWrap: {
    position: 'relative',
    marginBottom: 6,
  },
  editDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: K.green,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: K.bg,
  },

  displayName: {
    fontSize: 20,
    fontWeight: '800',
    color: K.textPrimary,
  },
  username: {
    fontSize: 13,
    color: K.textSecondary,
    marginBottom: 6,
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: K.surface2,
    borderWidth: 1,
    borderColor: K.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  editProfileText: {
    fontSize: 12,
    fontWeight: '600',
    color: K.textSecondary,
  },

  statsCard: {
    flexDirection: 'row',
    backgroundColor: K.surface,
    borderWidth: 1,
    borderColor: K.border,
    borderRadius: 18,
    margin: 16,
    overflow: 'hidden',
  },
  statItem: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 5,
  },
  statBorder: {
    borderRightWidth: 1,
    borderRightColor: K.border,
  },
  statIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 10,
    color: K.textMuted,
  },

  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: K.textPrimary,
  },
  sectionActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  sectionAction: {
    fontSize: 12,
    fontWeight: '600',
    color: K.green,
  },

  agendaList: {
    gap: 10,
  },
  emptyCard: {
    backgroundColor: K.surface,
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: K.border,
  },
  emptyText: { fontSize: 13, color: K.textSecondary },

  historyList: {
    gap: 8,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: K.surface,
    borderWidth: 1,
    borderColor: K.border,
    borderRadius: 12,
    padding: 12,
  },
  historyIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  historyBody: {
    flex: 1,
    gap: 2,
  },
  historyMatch: {
    fontSize: 13,
    fontWeight: '600',
    color: K.textPrimary,
  },
  historyAgenda: {
    fontSize: 11,
    color: K.textSecondary,
  },
  resultBadge: {
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderWidth: 1,
  },
  resultBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
});

export default ProfileScreen;
