import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import HomeScreen from '../screens/home/HomeScreen';
import AgendaListScreen from '../screens/agenda/AgendaListScreen';
import NotifScreen from '../screens/notifications/NotifScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import { K } from '../theme/colors';

export type BottomTabParamList = {
  HomeTab: undefined;
  AgendaTab: undefined;
  NotifTab: undefined;
  ProfileTab: undefined;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

function TabIcon({
  name,
  label,
  active,
}: {
  name: string;
  label: string;
  active: boolean;
}) {
  return (
    <View style={tabStyles.wrap}>
      <Icon
        name={name}
        size={22}
        color={active ? K.green : K.textMuted}
      />
      <Text
        style={[tabStyles.label, active && tabStyles.labelActive]}
        numberOfLines={1}
      >
        {label}
      </Text>
      {active && <View style={tabStyles.dot} />}
    </View>
  );
}

const tabStyles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 1, paddingTop: 4, width: 60 },
  label: { fontSize: 9, color: K.textMuted, fontWeight: '400' },
  labelActive: { color: K.green, fontWeight: '700' },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: K.green,
    marginTop: 1,
  },
});

const BottomTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: K.surface,
          borderTopColor: K.border,
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 4,
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={focused ? 'home' : 'home-outline'}
              label="Beranda"
              active={focused}
            />
          ),
        }}
      />
      <Tab.Screen
        name="AgendaTab"
        component={AgendaListScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={focused ? 'calendar-month' : 'calendar-month-outline'}
              label="Agenda"
              active={focused}
            />
          ),
        }}
      />
      <Tab.Screen
        name="NotifTab"
        component={NotifScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={focused ? 'bell' : 'bell-outline'}
              label="Notif"
              active={focused}
            />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={focused ? 'account' : 'account-outline'}
              label="Profil"
              active={focused}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;
