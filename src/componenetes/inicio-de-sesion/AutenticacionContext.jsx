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

  async function solicitarRecuperacion(correo) {
    const usuario = normalizarCorreo(correo);
    return solicitudApi('/autenticacion/solicitar-recuperacion', {
      method: 'POST',
      body: JSON.stringify({ correoElectronico: usuario }),
    });
  }

  async function restablecerContrasena(correo, pin, nuevaContrasena) {
    const correoElectronico = normalizarCorreo(correo);
    return solicitudApi('/autenticacion/restablecer-contrasena', {
      method: 'POST',
      body: JSON.stringify({ correoElectronico, pin, nuevaContrasena }),
    });
  }

  async function iniciarSesion(correo, contrasena) {
    const usuario = normalizarCorreo(correo);
    if (!contrasena) {
      console.warn('[Autenticación] Validación: falta la contraseña.');
      throw new Error('Ingresa tu contraseña.');
    }

    const datos = await solicitudApi('/autenticacion/iniciarsesion', {
      method: 'POST',
      body: JSON.stringify({
        usuario,
        contrasena,
      }),
    });

    const tokenRecibido = typeof datos?.token === 'string'
      ? datos.token.replace(/^Bearer\s+/i, '').trim()
      : '';
    if (!tokenRecibido || !datos?.usuario) {
      console.error('[Autenticación] La API respondió sin token o datos de usuario.');
      throw new Error('La API no devolvió un token de acceso y los datos del usuario.');
    }

    await guardarToken(tokenRecibido);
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

  function actualizarEstudiante(estudianteActualizado) {
    setUsuarioActual((actual) => {
      if (!actual) return actual;
      const estudiante = { ...actual.estudiante, ...estudianteActualizado };
      const nombre = estudiante.usuario?.nombre || [
        estudiante.primerNombre,
        estudiante.segundoNombre,
        estudiante.primerApellido,
        estudiante.segundoApellido,
      ].filter(Boolean).join(' ');
      return { ...actual, nombre, estudiante };
    });
  }

  return (
    <AutenticacionContext.Provider
      value={{
        usuarioActual,
        token,
        cargando,
        registrar,
        solicitarRecuperacion,
        restablecerContrasena,
        iniciarSesion,
        cerrarSesion,
        actualizarEstudiante,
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

function normalizarCorreo(correo) {
  const usuario = correo.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(usuario)) {
    console.warn('[Autenticación] Validación: el correo no tiene un formato válido.');
    throw new Error('Ingresa un correo electrónico válido.');
  }
  return usuario;
}
