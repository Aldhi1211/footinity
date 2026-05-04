import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { MainStackParamList } from '../../navigation/MainStack';
import {
  ManualPlayer,
  addManualPlayer,
  removeManualPlayer,
  subscribeManualPlayers,
} from '../../services/manualPlayerService';
import { K } from '../../theme/colors';

type Props = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'ManualPlayers'>;
  route: RouteProp<MainStackParamList, 'ManualPlayers'>;
};

const POSITIONS = [
  { code: 'GK',  label: 'Kiper' },
  { code: 'LB',  label: 'Bek Kiri' },
  { code: 'CB',  label: 'Bek Tengah' },
  { code: 'RB',  label: 'Bek Kanan' },
  { code: 'CDM', label: 'Gelandang Bertahan' },
  { code: 'CM',  label: 'Gelandang Tengah' },
  { code: 'CAM', label: 'Gelandang Serang' },
  { code: 'LW',  label: 'Sayap Kiri' },
  { code: 'RW',  label: 'Sayap Kanan' },
  { code: 'ST',  label: 'Striker' },
];

const POSITION_COLORS: Record<string, string> = {
  GK:  '#F59E0B',
  LB:  '#3B82F6',
  CB:  '#3B82F6',
  RB:  '#3B82F6',
  CDM: '#8B5CF6',
  CM:  '#8B5CF6',
  CAM: '#EC4899',
  LW:  '#22A855',
  RW:  '#22A855',
  ST:  '#EF4444',
};

const ManualPlayersScreen: React.FC<Props> = ({ navigation, route }) => {
  const { agendaId } = route.params;
  const [players, setPlayers] = useState<ManualPlayer[]>([]);
  const [name, setName] = useState('');
  const [position, setPosition] = useState('ST');
  const [adding, setAdding] = useState(false);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    const unsub = subscribeManualPlayers(agendaId, setPlayers);
    return unsub;
  }, [agendaId]);

  const handleAdd = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setAdding(true);
    try {
      await addManualPlayer(agendaId, trimmed, position);
      setName('');
      inputRef.current?.focus();
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = (player: ManualPlayer) => {
    Alert.alert(
      'Hapus Peserta',
      `Hapus ${player.name} dari daftar?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => removeManualPlayer(agendaId, player.id),
        },
      ],
    );
  };

  const posColor = (code: string) => POSITION_COLORS[code] ?? K.textMuted;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Icon name="chevron-left" size={20} color={K.textSecondary} />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Peserta Manual</Text>
            <Text style={styles.headerSub}>{players.length} peserta ditambahkan</Text>
          </View>
        </View>

        {/* Add form */}
        <View style={styles.formCard}>
          <Text style={styles.formLabel}>Nama Pemain</Text>
          <View style={styles.nameRow}>
            <View style={styles.inputWrap}>
              <Icon name="account-outline" size={16} color={K.textMuted} />
              <TextInput
                ref={inputRef}
                style={styles.input}
                placeholder="Masukkan nama pemain"
                placeholderTextColor={K.textMuted}
                value={name}
                onChangeText={setName}
                onSubmitEditing={handleAdd}
                returnKeyType="done"
              />
            </View>
            <TouchableOpacity
              style={[styles.addBtn, (!name.trim() || adding) && styles.addBtnDisabled]}
              onPress={handleAdd}
              disabled={!name.trim() || adding}
              activeOpacity={0.8}
            >
              {adding ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Icon name="plus" size={20} color="#fff" />
              )}
            </TouchableOpacity>
          </View>

          <Text style={[styles.formLabel, { marginTop: 12 }]}>Posisi</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.posRow}
          >
            {POSITIONS.map(p => {
              const active = position === p.code;
              const color = posColor(p.code);
              return (
                <TouchableOpacity
                  key={p.code}
                  style={[
                    styles.posPill,
                    active && { backgroundColor: color + '30', borderColor: color },
                  ]}
                  onPress={() => setPosition(p.code)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.posCode,
                      active && { color },
                    ]}
                  >
                    {p.code}
                  </Text>
                  <Text
                    style={[
                      styles.posLabel,
                      active && { color },
                    ]}
                  >
                    {p.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Player list */}
        <FlatList
          data={players}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="account-group-outline" size={48} color={K.textMuted} />
              <Text style={styles.emptyText}>Belum ada peserta manual</Text>
              <Text style={styles.emptySubText}>Tambahkan nama pemain di atas</Text>
            </View>
          }
          renderItem={({ item, index }) => {
            const color = posColor(item.position);
            return (
              <View style={styles.playerCard}>
                <View style={styles.playerLeft}>
                  <View style={[styles.numberBadge, { backgroundColor: K.surface3 }]}>
                    <Text style={styles.numberText}>{index + 1}</Text>
                  </View>
                  <View style={[styles.posBadge, { backgroundColor: color + '20' }]}>
                    <Text style={[styles.posBadgeText, { color }]}>{item.position}</Text>
                  </View>
                  <Text style={styles.playerName}>{item.name}</Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(item)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Icon name="trash-can-outline" size={18} color={K.danger} />
                </TouchableOpacity>
              </View>
            );
          }}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: K.bg },
  flex: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: K.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: K.surface2,
    borderWidth: 1,
    borderColor: K.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: K.textPrimary },
  headerSub: { fontSize: 12, color: K.textMuted, marginTop: 1 },

  formCard: {
    margin: 16,
    backgroundColor: K.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: K.border,
  },
  formLabel: { fontSize: 11, fontWeight: '600', color: K.textSecondary, marginBottom: 8 },
  nameRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: K.surface2,
    borderWidth: 1.5,
    borderColor: K.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  input: { flex: 1, fontSize: 14, color: K.textPrimary },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: K.green,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: K.green,
    shadowOpacity: 0.4,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  addBtnDisabled: { opacity: 0.45 },

  posRow: { gap: 8, paddingBottom: 2 },
  posPill: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: K.border,
    backgroundColor: K.surface2,
    minWidth: 68,
  },
  posCode: { fontSize: 12, fontWeight: '800', color: K.textSecondary },
  posLabel: { fontSize: 9, color: K.textMuted, marginTop: 2 },

  listContent: { paddingHorizontal: 16, paddingBottom: 32, gap: 10 },
  playerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: K.surface,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: K.border,
  },
  playerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  numberBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberText: { fontSize: 11, fontWeight: '700', color: K.textSecondary },
  posBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  posBadgeText: { fontSize: 11, fontWeight: '800' },
  playerName: { fontSize: 14, fontWeight: '600', color: K.textPrimary, flex: 1 },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: K.danger + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },

  empty: { alignItems: 'center', paddingTop: 48, gap: 8 },
  emptyText: { fontSize: 15, fontWeight: '600', color: K.textSecondary },
  emptySubText: { fontSize: 12, color: K.textMuted },
});

export default ManualPlayersScreen;
