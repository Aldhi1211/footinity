import React from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import auth from '@react-native-firebase/auth';
import AgendaCard from '../../components/AgendaCard';
import { useJoinedAgendas } from '../../hooks/useAgenda';
import { MainStackParamList } from '../../navigation/MainStack';

interface Props {
  navigation: NativeStackNavigationProp<MainStackParamList>;
}

const JoinedAgendaScreen: React.FC<Props> = ({ navigation }) => {
  const uid = auth().currentUser?.uid ?? '';
  const { agendas, loading } = useJoinedAgendas(uid);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={styles.headerTitle}>
          👥 Agenda Diikuti
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#22a855" />
        </View>
      ) : agendas.length === 0 ? (
        <View style={styles.center}>
          <Text variant="headlineMedium">👥</Text>
          <Text variant="bodyMedium" style={styles.emptyText}>
            Belum ada agenda yang diikuti
          </Text>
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
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f7f5' },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontWeight: '800',
    color: '#22a855',
  },
  list: {
    paddingTop: 8,
    paddingBottom: 24,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    color: '#999',
  },
});

export default JoinedAgendaScreen;
