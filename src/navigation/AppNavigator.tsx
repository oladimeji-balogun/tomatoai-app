// root stack navigator for the app - typed params, no headers

import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import {NavigationContainer} from '@react-navigation/native';

import type {DiagnosisResult} from '../services/inferenceService';
import {HomeScreen} from '../screens/HomeScreen';
import {DiagnoseScreen} from '../screens/DiagnoseScreen';
import {ResultScreen} from '../screens/ResultScreen';

export type RootStackParamList = {
  Home: undefined;
  Diagnose: {imageUri: string};
  Result: {imageUri: string; diagnosis: DiagnosisResult};
};

const Stack = createStackNavigator<RootStackParamList>();

export function AppNavigator(): React.JSX.Element {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Diagnose" component={DiagnoseScreen} />
        <Stack.Screen name="Result" component={ResultScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
