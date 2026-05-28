import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import AttendanceScreen from '../screens/AttendanceScreen';
import RegisterCrismandoScreen from '../screens/register/RegisterCrismandoScreen';
import RegisterCatequistaScreen from '../screens/register/RegisterCatequistaScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator initialRouteName="Login">
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Menu Principal' }}
      />
      <Stack.Screen
        name="RegisterCrismando"
        component={RegisterCrismandoScreen}
        options={{ title: 'Inscrição de Crismando' }}
      />
      <Stack.Screen
        name="RegisterCatequista"
        component={RegisterCatequistaScreen}
        options={{ title: 'Cadastro de Catequista' }}
      />
      <Stack.Screen
        name="Attendance"
        component={AttendanceScreen}
        options={{ title: 'Controle de Presença' }}
      />
    </Stack.Navigator>
  );
}