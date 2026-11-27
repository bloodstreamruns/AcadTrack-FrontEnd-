import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdministracionAcademica from '../pantallas/AdministracionAcademica';
import Inicio from '../pantallas/Inicio';
import Perfil from '../pantallas/Perfil';

const Stack = createNativeStackNavigator();

export default function Navegacion() {
  return (
    <Stack.Navigator initialRouteName="Inicio" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Perfil" component={Perfil} />
      <Stack.Screen name="AdministracionAcademica" component={AdministracionAcademica} />
      <Stack.Screen name="Inicio" component={Inicio} />
    </Stack.Navigator>
  );
};
