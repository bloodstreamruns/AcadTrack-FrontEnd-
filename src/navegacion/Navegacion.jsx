import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Inicio from '../pantallas/Inicio';
import Inicio2 from '../pantallas/Inicio2';

const Stack = createNativeStackNavigator();

export default function Navegacion() {
  return (
    <Stack.Navigator initialRouteName="Inicio">
      <Stack.Screen name="Inicio2" component={Inicio2} />
      <Stack.Screen name="Inicio" component={Inicio} />
    </Stack.Navigator>
  );
};
