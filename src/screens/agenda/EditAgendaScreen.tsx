import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import firestore from '@react-native-firebase/firestore';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { MainStackParamList } from '../../navigation/MainStack';
import { updateAgenda } from '../../services/agendaService';
import { Agenda } from '../../types/agenda';
import { CATEGORY_CONFIG, AgendaCategory } from '../../types/agenda';
import { K } from '../../theme/colors';

type Props = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'EditAgenda'>;
  route: RouteProp<MainStackParamList, 'EditAgenda'>;
};

const MIN_PLAYERS = 5;
const MAX_PLAYERS = 40;

const CATEGORIES: AgendaCategory[] = ['futsal', 'mini_soccer', 'football'];

const EditAgendaScreen: React.FC<Props> = ({ navigation, route }) => {
  const { agendaId } = route.params;

  const [loadingData, setLoadingData] = useState(true);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(new Date());
  const [timeStart, setTimeStart] = useState(new Date());
  const [timeEnd, setTimeEnd] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 2);
    return d;
  });
  const [isPublic, setIsPublic] = useState(true);
  const [maxParticipants, setMaxParticipants] = useState(12);
  const [category, setCategory] = useState<AgendaCategory>('futsal');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    firestore()
      .collection('agendas')
      .doc(agendaId)
      .get()
      .then(doc => {
        if (!doc.exists) return;
        const a = doc.data() as Agenda;

        setTitle(a.title);
        setLocation(a.location);
        setIsPublic(a.visibility === 'public');
        setMaxParticipants(a.maxParticipants);
        if (a.category) setCategory(a.category);

        const agendaDate = a.date.toDate();
        setDate(agendaDate);

        const [startH, startM] = a.time.split(':').map(Number);
        const startDate = new Date();
        startDate.setHours(startH, startM, 0, 0);
        setTimeStart(startDate);

        if (a.timeEnd) {
          const [endH, endM] = a.timeEnd.split(':').map(Number);
          const endDate = new Date();
          endDate.setHours(endH, endM, 0, 0);
          setTimeEnd(endDate);
        }
      })
      .finally(() => setLoadingData(false));
  }, [agendaId]);

  const timeStartStr = format(timeStart, 'HH:mm');
  const timeEndStr = format(timeEnd, 'HH:mm');
  const dateStr = format(date, 'EEEE, dd MMM yyyy', { locale: localeId });
  const sliderPercent = ((maxParticipants - MIN_PLAYERS) / (MAX_PLAYERS - MIN_PLAYERS)) * 100;

  const handleSubmit = async () => {
    if (!title.trim() || !location.trim()) {
      setError('Nama agenda dan lokasi wajib diisi');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const combinedDate = new Date(date);
      combinedDate.setHours(timeStart.getHours(), timeStart.getMinutes(), 0, 0);

      await updateAgenda(agendaId, {
        title: title.trim(),
        location: location.trim(),
        date: firestore.Timestamp.fromDate(combinedDate),
        time: timeStartStr,
        timeEnd: timeEndStr,
        visibility: isPublic ? 'public' : 'private',
        maxParticipants,
        category,
      });

      navigation.goBack();
    } catch {
      setError('Gagal menyimpan perubahan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingCenter}>
          <ActivityIndicator size="large" color={K.green} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Icon name="chevron-left" size={20} color={K.textSecondary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Agenda</Text>
        </View>

        {/* Nama Agenda */}
        <View style={styles.fieldWrap}>
          <Text style={styles.fieldLabel}>Nama Agenda</Text>
          <View style={styles.inputWrap}>
            <Icon name="soccer" size={16} color={K.textMuted} />
            <TextInput
              style={styles.input}
              placeholder="Futsal Sabtu Sore"
              placeholderTextColor={K.textMuted}
              value={title}
              onChangeText={setTitle}
            />
          </View>
        </View>

        {/* Tanggal */}
        <View style={styles.fieldWrap}>
          <Text style={styles.fieldLabel}>Tanggal</Text>
          <TouchableOpacity
            style={[styles.inputWrap, styles.inputActive]}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.8}
          >
            <Icon name="calendar" size={16} color={K.green} />
            <Text style={styles.inputValue}>{dateStr}</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(_, selected) => {
                setShowDatePicker(false);
                if (selected) setDate(selected);
              }}
            />
          )}
        </View>

        {/* Waktu mulai & selesai */}
        <View style={styles.timeRow}>
          <View style={[styles.fieldWrap, { flex: 1 }]}>
            <Text style={styles.fieldLabel}>Waktu Mulai</Text>
            <TouchableOpacity
              style={styles.inputWrap}
              onPress={() => setShowStartPicker(true)}
              activeOpacity={0.8}
            >
              <Icon name="clock-outline" size={16} color={K.textMuted} />
              <Text style={styles.inputValue}>{timeStartStr}</Text>
            </TouchableOpacity>
            {showStartPicker && (
              <DateTimePicker
                value={timeStart}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_, selected) => {
                  setShowStartPicker(false);
                  if (selected) setTimeStart(selected);
                }}
              />
            )}
          </View>

          <View style={[styles.fieldWrap, { flex: 1 }]}>
            <Text style={styles.fieldLabel}>Waktu Selesai</Text>
            <TouchableOpacity
              style={styles.inputWrap}
              onPress={() => setShowEndPicker(true)}
              activeOpacity={0.8}
            >
              <Icon name="clock-check-outline" size={16} color={K.textMuted} />
              <Text style={styles.inputValue}>{timeEndStr}</Text>
            </TouchableOpacity>
            {showEndPicker && (
              <DateTimePicker
                value={timeEnd}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_, selected) => {
                  setShowEndPicker(false);
                  if (selected) setTimeEnd(selected);
                }}
              />
            )}
          </View>
        </View>

        {/* Lokasi */}
        <View style={styles.fieldWrap}>
          <Text style={styles.fieldLabel}>Nama Lapangan / Venue</Text>
          <View style={styles.inputWrap}>
            <Icon name="map-marker-outline" size={16} color={K.textMuted} />
            <TextInput
              style={styles.input}
              placeholder="Lapangan GBK Arena"
              placeholderTextColor={K.textMuted}
              value={location}
              onChangeText={setLocation}
            />
          </View>
        </View>

        {/* Public Toggle */}
        <View style={[styles.toggleCard, isPublic && styles.toggleCardActive]}>
          <View style={styles.toggleLeft}>
            <Icon
              name="shield-check-outline"
              size={18}
              color={isPublic ? K.green : K.textMuted}
            />
            <View>
              <Text style={styles.toggleTitle}>Agenda Publik</Text>
              <Text style={styles.toggleDesc}>
                {isPublic ? 'Siapa saja bisa bergabung' : 'Hanya via undangan'}
              </Text>
            </View>
          </View>
          <Switch
            value={isPublic}
            onValueChange={setIsPublic}
            trackColor={{ false: K.surface3, true: K.green }}
            thumbColor="#fff"
          />
        </View>

        {/* Kategori Pertandingan */}
        <View style={styles.fieldWrap}>
          <Text style={styles.fieldLabel}>Kategori Pertandingan</Text>
          <View style={styles.categoryRow}>
            {CATEGORIES.map(cat => {
              const config = CATEGORY_CONFIG[cat];
              const isActive = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryCard,
                    isActive
                      ? { borderColor: config.color, backgroundColor: config.color + '15' }
                      : { borderColor: K.border, backgroundColor: K.surface2 },
                  ]}
                  onPress={() => setCategory(cat)}
                  activeOpacity={0.8}
                >
                  <Icon
                    name={config.icon}
                    size={22}
                    color={isActive ? config.color : K.textMuted}
                  />
                  <Text
                    style={[
                      styles.categoryLabel,
                      { color: isActive ? config.color : K.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {config.label}
                  </Text>
                  <Text style={[styles.categorySubLabel, { color: isActive ? config.color : K.textMuted }]}>
                    {config.playersPerTeam} vs {config.playersPerTeam}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Max Players */}
        <View style={styles.fieldWrap}>
          <View style={styles.sliderHeader}>
            <View style={styles.sliderLabelRow}>
              <Icon name="account-group-outline" size={14} color={K.textMuted} />
              <Text style={styles.fieldLabel}>Maksimal Pemain</Text>
            </View>
            <Text style={styles.sliderValue}>{maxParticipants}</Text>
          </View>
          <View style={styles.sliderButtons}>
            <TouchableOpacity
              style={styles.sliderBtn}
              onPress={() => setMaxParticipants(p => Math.max(MIN_PLAYERS, p - 1))}
            >
              <Icon name="minus" size={16} color={K.textPrimary} />
            </TouchableOpacity>
            <View style={styles.sliderTrack}>
              <View style={[styles.sliderFill, { width: `${sliderPercent}%` }]} />
            </View>
            <TouchableOpacity
              style={[styles.sliderBtn, styles.sliderBtnPlus]}
              onPress={() => setMaxParticipants(p => Math.min(MAX_PLAYERS, p + 1))}
            >
              <Icon name="plus" size={16} color={K.green} />
            </TouchableOpacity>
          </View>
          <View style={styles.sliderLabels}>
            <Text style={styles.sliderLabel}>{MIN_PLAYERS} pemain</Text>
            <Text style={styles.sliderLabel}>{MAX_PLAYERS} pemain</Text>
          </View>
        </View>

        {!!error && <Text style={styles.errorText}>{error}</Text>}

        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Icon name="content-save-outline" size={18} color="#fff" />
              <Text style={styles.submitBtnText}>Simpan Perubahan</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: K.bg },
  loadingCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { padding: 24, paddingBottom: 40 },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 24,
    marginTop: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: K.surface2,
    borderWidth: 1,
    borderColor: K.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: K.textPrimary },

  fieldWrap: { marginBottom: 14, gap: 6 },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: K.textSecondary },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: K.surface2,
    borderWidth: 1.5,
    borderColor: K.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  inputActive: {
    borderColor: K.green,
    shadowColor: K.green,
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 2,
  },
  input: { flex: 1, fontSize: 14, color: K.textPrimary },
  inputValue: { flex: 1, fontSize: 14, color: K.textPrimary },

  timeRow: { flexDirection: 'row', gap: 10 },

  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: K.surface,
    borderWidth: 1,
    borderColor: K.border,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },
  toggleCardActive: { borderColor: K.green + '40' },
  toggleLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  toggleTitle: { fontSize: 14, fontWeight: '600', color: K.textPrimary },
  toggleDesc: { fontSize: 11, color: K.textSecondary, marginTop: 2 },

  categoryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 4,
    gap: 4,
  },
  categoryLabel: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  categorySubLabel: {
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
  },

  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sliderValue: { fontSize: 18, fontWeight: '800', color: K.green },
  sliderButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  sliderBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: K.surface2,
    borderWidth: 1,
    borderColor: K.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sliderBtnPlus: {
    backgroundColor: K.green + '20',
    borderColor: K.green + '40',
  },
  sliderTrack: {
    flex: 1,
    height: 4,
    backgroundColor: K.surface3,
    borderRadius: 2,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: K.green,
    borderRadius: 2,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  sliderLabel: { fontSize: 10, color: K.textMuted },

  errorText: {
    fontSize: 13,
    color: K.danger,
    marginBottom: 12,
    textAlign: 'center',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: K.green,
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 8,
    shadowColor: K.green,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});

export default EditAgendaScreen;
