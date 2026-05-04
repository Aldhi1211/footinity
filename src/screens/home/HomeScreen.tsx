import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import auth from '@react-native-firebase/auth';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { MainStackParamList } from '../../navigation/MainStack';
import { BottomTabParamList } from '../../navigation/BottomTabNavigator';
import AgendaCard from '../../components/AgendaCard';
import { usePublicAgendas, useMyAgendas } from '../../hooks/useAgenda';
import { useNotifications } from '../../hooks/useNotifications';
import { K } from '../../theme/colors';

type NavProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'HomeTab'>,
  NativeStackNavigationProp<MainStackParamList>
>;

interface Props {
  navigation: NavProp;
}

function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const colors = ['#22A855', '#F59E0B', '#3B82F6', '#EF4444', '#A855F7'];
  const bg = colors[name.charCodeAt(0) % colors.length];
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <View style={[
      styles.avatarBase,
      { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
    ]}>
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: size * 0.35 }}>{initials}</Text>
    </View>
  );
}

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const user = auth().currentUser!;
  const displayName = user.displayName ?? user.email?.split('@')[0] ?? 'Pengguna';
  const { agendas: publicAgendas, loading: publicLoading } = usePublicAgendas();
  const { agendas: myAgendas, loading: myLoading } = useMyAgendas(user.uid);

  const { unreadCount } = useNotifications(user.uid);
  const upcoming = myAgendas.slice(0, 5);
  const publicNear = publicAgendas.slice(0, 4);
  const nextAgenda = upcoming[0];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Avatar name={displayName} size={44} />
            <View>
              <Text style={styles.greeting}>Hei, selamat datang 👋</Text>
              <Text style={styles.userName}>{displayName}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.notifBtn}
            onPress={() => navigation.navigate('NotifTab' as any)}
            activeOpacity={0.8}
          >
            <Icon name="bell-outline" size={20} color={K.textSecondary} />
            {unreadCount > 0 && <View style={styles.notifDot} />}
          </TouchableOpacity>
        </View>

        {/* Hero banner — nearest upcoming agenda */}
        {nextAgenda && (
          <TouchableOpacity
            style={styles.heroBanner}
            onPress={() => navigation.navigate('AgendaDetail', { agendaId: nextAgenda.id })}
            activeOpacity={0.85}
          >
            {/* Background icon decoration */}
            <View style={styles.heroBgIcon}>
              <Icon name="soccer" size={90} color={K.green} style={{ opacity: 0.08 }} />
            </View>

            <Text style={styles.heroLabel}>Jadwal terdekat</Text>
            <Text style={styles.heroTitle} numberOfLines={1}>{nextAgenda.title}</Text>

            <View style={styles.heroChips}>
              <View style={styles.heroChip}>
                <Icon name="calendar" size={12} color={K.green} />
                <Text style={styles.heroChipText}>
                  {format(nextAgenda.date.toDate(), 'd MMM yyyy', { locale: localeId })}
                </Text>
              </View>
              <View style={styles.heroChip}>
                <Icon name="clock-outline" size={12} color={K.green} />
                <Text style={styles.heroChipText}>{nextAgenda.time} WIB</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={() => navigation.navigate('CreateAgenda')}
            activeOpacity={0.8}
          >
            <Icon name="plus" size={16} color="#fff" />
            <Text style={styles.btnPrimaryText}>Buat Agenda</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.btnOutline}
            onPress={() => navigation.navigate('AgendaTab' as any)}
            activeOpacity={0.8}
          >
            <Icon name="magnify" size={16} color={K.green} />
            <Text style={styles.btnOutlineText}>Cari Agenda</Text>
          </TouchableOpacity>
        </View>

        {/* Agenda Mendatang */}
        <View>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Agenda Mendatang</Text>
            <TouchableOpacity onPress={() => navigation.navigate('AgendaTab' as any)}>
              <Text style={styles.sectionAction}>Semua →</Text>
            </TouchableOpacity>
          </View>

          {myLoading ? (
            <ActivityIndicator color={K.green} style={{ marginVertical: 20 }} />
          ) : upcoming.length === 0 ? (
            <View style={styles.emptyCard}>
              <Icon name="calendar-blank-outline" size={36} color={K.textMuted} />
              <Text style={styles.emptyText}>Belum ada agenda mendatang</Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            >
              {upcoming.map(item => (
                <View key={item.id} style={styles.horizontalCard}>
                  <AgendaCard
                    agenda={item}
                    onPress={() => navigation.navigate('AgendaDetail', { agendaId: item.id })}
                  />
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Agenda Publik */}
        <View style={styles.publicSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Agenda Publik Terdekat</Text>
            <TouchableOpacity onPress={() => navigation.navigate('AgendaTab' as any)}>
              <Text style={styles.sectionAction}>Lihat Semua →</Text>
            </TouchableOpacity>
          </View>

          {publicLoading ? (
            <ActivityIndicator color={K.green} style={{ marginVertical: 20 }} />
          ) : publicNear.length === 0 ? (
            <View style={styles.emptyCard}>
              <Icon name="soccer" size={36} color={K.textMuted} />
              <Text style={styles.emptyText}>Belum ada agenda publik</Text>
            </View>
          ) : (
            <View style={styles.verticalList}>
              {publicNear.map(item => (
                <AgendaCard
                  key={item.id}
                  agenda={item}
                  compact
                  onPress={() => navigation.navigate('AgendaDetail', { agendaId: item.id })}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: K.bg },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 80 },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarBase: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: K.green,
  },
  greeting: {
    fontSize: 12,
    color: K.textSecondary,
  },
  userName: {
    fontSize: 17,
    fontWeight: '700',
    color: K.textPrimary,
  },
  notifBtn: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: K.surface2,
    borderWidth: 1,
    borderColor: K.border,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: K.danger,
    borderWidth: 2,
    borderColor: K.bg,
  },

  heroBanner: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: K.surface,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: K.green + '25',
    overflow: 'hidden',
    position: 'relative',
  },
  heroBgIcon: {
    position: 'absolute',
    right: -10,
    top: -10,
  },
  heroLabel: {
    fontSize: 12,
    color: K.textSecondary,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: K.textPrimary,
    marginBottom: 12,
  },
  heroChips: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  heroChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  heroChipText: {
    fontSize: 11,
    color: K.textSecondary,
  },

  quickActions: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  btnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: K.green,
    borderRadius: 12,
    paddingVertical: 12,
    shadowColor: K.green,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  btnPrimaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
  },
  btnOutline: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'transparent',
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: K.green,
  },
  btnOutlineText: {
    fontSize: 13,
    fontWeight: '700',
    color: K.green,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: K.textPrimary,
  },
  sectionAction: {
    fontSize: 12,
    fontWeight: '600',
    color: K.green,
  },

  horizontalList: {
    paddingHorizontal: 20,
    gap: 12,
  },
  horizontalCard: {
    width: 230,
  },

  publicSection: {
    marginTop: 20,
  },
  verticalList: {
    paddingHorizontal: 20,
    gap: 10,
  },

  emptyCard: {
    marginHorizontal: 20,
    backgroundColor: K.surface,
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: K.border,
  },
  emptyText: {
    fontSize: 13,
    color: K.textSecondary,
  },
});

export default HomeScreen;
