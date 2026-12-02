import { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { setAuthToken, solicitudApi } from '../../configuracion/api';

const AutenticacionContext = createContext(null);

export function AutenticacionProvider({ children }) {
  const [usuarioActual, setUsuarioActual] = useState(null);
  const [token, setToken] = useState(null);
  const [cargando, setCargando] = useState(true);

  async function guardarToken(valor) {
    setToken(valor);
    setAuthToken(valor);
    if (valor) {
      if (Platform.OS === 'web') {
        window.localStorage.setItem('acadtrack-token', valor);
      } else {
        await SecureStore.setItemAsync('acadtrack-token', valor);
      }
    } else if (Platform.OS === 'web') {
      window.localStorage.removeItem('acadtrack-token');
    } else {
      await SecureStore.deleteItemAsync('acadtrack-token');
    }
  }

  useEffect(() => {
    async function restaurarSesion() {
      try {
        let valor = null;
        if (Platform.OS === 'web') {
          valor = window.localStorage.getItem('acadtrack-token');
        } else {
          valor = await SecureStore.getItemAsync('acadtrack-token');
        }

        if (valor) {
          const datos = await solicitudApi('/autenticacion/perfil', {}, valor);
          setAuthToken(valor);
          setToken(valor);
          setUsuarioActual({
            id: datos.usuario.id,
            nombre: datos.usuario.nombre,
            correo: datos.usuario.correoElectronico,
            correoElectronico: datos.usuario.correoElectronico,
            rol: datos.usuario.rol,
            estudiante: datos.estudiante,
          });
        }
      } catch {
        await guardarToken(null);
      } finally {
        setCargando(false);
      }
    }

    restaurarSesion();
  }, []);

  async function registrar(datosRegistro) {
    await solicitudApi('/autenticacion/registro', {
      method: 'POST',
      body: JSON.stringify(datosRegistro),
    });
  }

  async function solicitarPin(correo) {
    await solicitudApi('/autenticacion/solicitarpin', {
      method: 'POST',
      body: JSON.stringify({ usuario: correo.trim().toLowerCase() }),
    });
  }

  async function iniciarSesion(correo, contrasena, pin) {
    if (!/^\d{6}$/.test(pin)) {
      throw new Error('El PIN debe tener exactamente seis dígitos.');
    }

    const datos = await solicitudApi('/autenticacion/iniciarsesion', {
      method: 'POST',
      body: JSON.stringify({
        usuario: correo.trim().toLowerCase(),
        contrasena,
        pin,
      }),
    });

    await guardarToken(datos.token);
    setUsuarioActual({
      id: datos.usuario.id,
      nombre: datos.usuario.nombre,
      correo: datos.usuario.correoElectronico,
      correoElectronico: datos.usuario.correoElectronico,
      rol: datos.usuario.rol,
      estudiante: datos.estudiante,
    });
  }

  async function cerrarSesion() {
    if (token) {
      try {
        await solicitudApi(
          '/autenticacion/cerrarsesion',
          { method: 'POST' },
          token,
        );
      } catch {
        // La sesión local se elimina incluso si el servidor ya la invalidó.
      }
    }

    await guardarToken(null);
    setUsuarioActual(null);
  }

  return (
    <AutenticacionContext.Provider
      value={{
        usuarioActual,
        token,
        cargando,
        registrar,
        solicitarPin,
        iniciarSesion,
        cerrarSesion,
      }}
    >
      {children}
    </AutenticacionContext.Provider>
  );
}

export function useAutenticacion() {
  const context = useContext(AutenticacionContext);
  if (!context) {
    throw new Error('useAutenticacion requiere AutenticacionProvider.');
  }
  return context;
}
