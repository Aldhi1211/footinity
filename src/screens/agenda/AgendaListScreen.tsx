import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import auth from '@react-native-firebase/auth';
import AgendaCard from '../../components/AgendaCard';
import { useMyAgendas } from '../../hooks/useAgenda';
import { MainStackParamList } from '../../navigation/MainStack';
import { BottomTabParamList } from '../../navigation/BottomTabNavigator';
import { K } from '../../theme/colors';

type NavProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'AgendaTab'>,
  NativeStackNavigationProp<MainStackParamList>
>;

interface Props {
  navigation: NavProp;
}

const AgendaListScreen: React.FC<Props> = ({ navigation }) => {
  const uid = auth().currentUser?.uid ?? '';
  const { agendas, loading } = useMyAgendas(uid);

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Agenda Saya</Text>
        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => navigation.navigate('CreateAgenda')}
          activeOpacity={0.8}
        >
          <Text style={styles.createBtnText}>+ Buat</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={K.green} />
        </View>
      ) : agendas.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyEmoji}>📋</Text>
          <Text style={styles.emptyTitle}>Belum ada agenda</Text>
          <Text style={styles.emptyDesc}>Buat agenda pertama kamu sekarang</Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => navigation.navigate('CreateAgenda')}
            activeOpacity={0.8}
          >
            <Text style={styles.emptyBtnText}>+ Buat Agenda</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={agendas}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <AgendaCard
              agenda={item}
              onPress={() => navigation.navigate('AgendaDetail', { agendaId: item.id })}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: K.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: K.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: K.textPrimary,
  },
  createBtn: {
    backgroundColor: K.green,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  createBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
  },
  list: {
    padding: 20,
    paddingBottom: 80,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  emptyEmoji: { fontSize: 48, marginBottom: 8 },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: K.textPrimary,
  },
  emptyDesc: {
    fontSize: 13,
    color: K.textSecondary,
    marginBottom: 16,
  },
  emptyBtn: {
    backgroundColor: K.green,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  emptyBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
});

export default AgendaListScreen;
