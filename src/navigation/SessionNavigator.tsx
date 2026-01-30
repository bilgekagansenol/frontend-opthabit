import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  SessionListScreen,
  NewSessionScreen,
  ActiveSessionScreen,
  SessionDetailScreen,
} from '../screens/Session';
import { SessionStackParamList } from '../types';
import { COLORS, FONTS } from '../constants/theme';

const Stack = createNativeStackNavigator<SessionStackParamList>();

const SessionNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.surface,
        },
        headerTintColor: COLORS.primary,
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: FONTS.sizes.lg,
        },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen
        name="SessionList"
        component={SessionListScreen}
        options={{ title: 'Oturumlar' }}
      />
      <Stack.Screen
        name="NewSession"
        component={NewSessionScreen}
        options={{ title: 'Yeni Oturum' }}
      />
      <Stack.Screen
        name="ActiveSession"
        component={ActiveSessionScreen}
        options={{
          title: 'Aktif Oturum',
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="SessionDetail"
        component={SessionDetailScreen}
        options={{ title: 'Oturum Detayı' }}
      />
    </Stack.Navigator>
  );
};

export default SessionNavigator;
