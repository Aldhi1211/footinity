import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomTabNavigator from './BottomTabNavigator';
import AgendaDetailScreen from '../screens/agenda/AgendaDetailScreen';
import CreateAgendaScreen from '../screens/agenda/CreateAgendaScreen';
import EditAgendaScreen from '../screens/agenda/EditAgendaScreen';
import ManageAgendaScreen from '../screens/agenda/ManageAgendaScreen';
import ManualPlayersScreen from '../screens/agenda/ManualPlayersScreen';
import MatchDetailScreen from '../screens/match/MatchDetailScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';

export type MainStackParamList = {
  Tabs: undefined;
  AgendaDetail: { agendaId: string };
  CreateAgenda: undefined;
  EditAgenda: { agendaId: string };
  ManageAgenda: { agendaId: string };
  ManualPlayers: { agendaId: string };
  MatchDetail: { agendaId: string; matchId: string };
  EditProfile: { initialName: string; initialPhotoUrl: string };
};

const Stack = createNativeStackNavigator<MainStackParamList>();

const MainStack: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={BottomTabNavigator} />
      <Stack.Screen name="AgendaDetail" component={AgendaDetailScreen} />
      <Stack.Screen name="CreateAgenda" component={CreateAgendaScreen} />
      <Stack.Screen name="EditAgenda" component={EditAgendaScreen} />
      <Stack.Screen name="ManageAgenda" component={ManageAgendaScreen} />
      <Stack.Screen name="ManualPlayers" component={ManualPlayersScreen} />
      <Stack.Screen name="MatchDetail" component={MatchDetailScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
    </Stack.Navigator>
  );
};

export default MainStack;
