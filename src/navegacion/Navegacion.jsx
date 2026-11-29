import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdministracionAcademica from '../pantallas/AdministracionAcademica';
import Calendario from '../pantallas/Calendario';
import Inicio from '../pantallas/Inicio';
import GestionUsuarios from '../pantallas/GestionUsuarios';
import HorariosActividades from '../pantallas/HorariosActividades';
import MatriculaPensum from '../pantallas/MatriculaPensum';
import MetasAcademicas from '../pantallas/MetasAcademicas';
import Perfil from '../pantallas/Perfil';

const Stack = createNativeStackNavigator();

export default function Navegacion() {
  return (
    <Stack.Navigator initialRouteName="Inicio" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Perfil" component={Perfil} />
      <Stack.Screen name="AdministracionAcademica" component={AdministracionAcademica} />
      <Stack.Screen name="GestionUsuarios" component={GestionUsuarios} />
      <Stack.Screen name="HorariosActividades" component={HorariosActividades} />
      <Stack.Screen name="MatriculaPensum" component={MatriculaPensum} />
      <Stack.Screen name="Calendario" component={Calendario} />
      <Stack.Screen name="MetasAcademicas" component={MetasAcademicas} />
      <Stack.Screen name="Inicio" component={Inicio} />
    </Stack.Navigator>
  );
};
