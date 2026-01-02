import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { RootStackParamList } from './RootStackParamList';

import LoginScreen from '../screen/LoginScreen';
import RegisterScreen from '../screen/RegisterScreen';

import HomeScreen from '../screen/HomeScreen';
import BarcodeScanner from '../screen/BarcodeScanner';
import History from '../screen/History';
import SOS from '../screen/SOS';

import ProfileSetup from '../screen/ProfileSetup';
import UserInfo from '../screen/UserInfo';
import Account from '../screen/Account';
import About from '../screen/About';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function StackNavigator() {
  return (
    <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
      
      {/* AUTH SCREENS */}
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />

      {/* MAIN APP SCREENS */}
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="BarcodeScanner" component={BarcodeScanner} />
      <Stack.Screen name="History" component={History} />
      <Stack.Screen name="SOS" component={SOS} />

      {/* ACCOUNT RELATED */}
      <Stack.Screen name="ProfileSetup" component={ProfileSetup} />
      <Stack.Screen name="UserInfo" component={UserInfo} />
      <Stack.Screen name="Account" component={Account} />
      <Stack.Screen name="About" component={About} />
    </Stack.Navigator>
  );
}
