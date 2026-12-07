import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdministracionAcademica from '../pantallas/AdministracionAcademica';
import Calendario from '../pantallas/Calendario';
import CalificacionesAcademico from '../pantallas/CalificacionesAcademico';
import Inicio from '../pantallas/Inicio';
import HorariosActividades from '../pantallas/HorariosActividades';
import MaterialEstudio from '../pantallas/MaterialEstudio';
import MatriculaPensum from '../pantallas/MatriculaPensum';
import MetasAcademicas from '../pantallas/MetasAcademicas';
import Perfil from '../pantallas/Perfil';
import InicioSesion from '../componenetes/inicio-de-sesion/InicioSesion';
import RecuperarContrasena from '../componenetes/inicio-de-sesion/RecuperarContrasena';
import Registro from '../componenetes/inicio-de-sesion/Registro';
import BarraInicio from '../componenetes/BarraInicio';
import { useAutenticacion } from '../componenetes/inicio-de-sesion/AutenticacionContext';

const Stack = createNativeStackNavigator();

export default function Navegacion() {
  const { usuarioActual, cargando } = useAutenticacion();

  if (cargando) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack.Navigator
      key={usuarioActual ? 'aplicacion' : 'autenticacion'}
      initialRouteName={usuarioActual ? 'Inicio' : 'InicioSesion'}
      screenOptions={{
        headerShown: Boolean(usuarioActual),
        header: ({ route }) => <BarraInicio mostrarSaludo={route.name === 'Inicio'} />,
      }}
    >
      {usuarioActual ? (
        <>
          <Stack.Screen name="Perfil" component={Perfil} />
          <Stack.Screen name="AdministracionAcademica" component={AdministracionAcademica} />
          <Stack.Screen name="HorariosActividades" component={HorariosActividades} />
          <Stack.Screen name="MaterialEstudio" component={MaterialEstudio} />
          <Stack.Screen name="MatriculaPensum" component={MatriculaPensum} />
          <Stack.Screen name="Calendario" component={Calendario} />
          <Stack.Screen name="CalificacionesAcademico" component={CalificacionesAcademico} />
          <Stack.Screen name="MetasAcademicas" component={MetasAcademicas} />
          <Stack.Screen name="Inicio" component={Inicio} />
        </>
      ) : (
        <>
          <Stack.Screen name="InicioSesion" component={InicioSesion} />
          <Stack.Screen name="RecuperarContrasena" component={RecuperarContrasena} />
          <Stack.Screen name="Registro" component={Registro} />
        </>
      )}
    </Stack.Navigator>
  );
};
