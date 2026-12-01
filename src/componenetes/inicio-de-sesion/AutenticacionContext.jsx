import { createContext, useContext, useState } from 'react';

const AutenticacionContext = createContext(null);

export function AutenticacionProvider({ children }) {
  const [usuarios, setUsuarios] = useState([]);
  const [usuarioActual, setUsuarioActual] = useState(null);
  const [pinPendiente, setPinPendiente] = useState(null);

  function registrar({ nombre, correo, contrasena }) {
    const correoNormalizado = correo.trim().toLowerCase();
    if (usuarios.some((usuario) => usuario.correo === correoNormalizado)) {
      return 'Ya existe una cuenta con ese correo.';
    }

    setUsuarios((actuales) => [
      ...actuales,
      { nombre: nombre.trim(), correo: correoNormalizado, contrasena },
    ]);
    return null;
  }

  function solicitarPin(correo, contrasena) {
    const correoNormalizado = correo.trim().toLowerCase();
    setPinPendiente(null);
    const usuario = usuarios.find(
      (item) =>
        item.correo === correoNormalizado && item.contrasena === contrasena,
    );

    if (!usuario) {
      return { error: 'El correo o la contraseña no son correctos.' };
    }

    const pin = String(Math.floor(100000 + Math.random() * 900000));
    setPinPendiente({ correo: correoNormalizado, pin });
    return { pin };
  }

  function iniciarSesion(correo, contrasena, pin) {
    const correoNormalizado = correo.trim().toLowerCase();
    const usuario = usuarios.find(
      (item) =>
        item.correo === correoNormalizado && item.contrasena === contrasena,
    );

    if (!usuario) {
      return 'El correo o la contraseña no son correctos.';
    }
    if (!/^\d{6}$/.test(pin)) {
      return 'El PIN debe tener exactamente seis dígitos.';
    }
    if (
      !pinPendiente ||
      pinPendiente.correo !== correoNormalizado ||
      pinPendiente.pin !== pin
    ) {
      return 'Solicita un PIN nuevo e ingrésalo correctamente.';
    }

    setUsuarioActual({ nombre: usuario.nombre, correo: usuario.correo });
    setPinPendiente(null);
    return null;
  }

  function cerrarSesion() {
    setUsuarioActual(null);
    setPinPendiente(null);
  }

  return (
    <AutenticacionContext.Provider
      value={{
        usuarioActual,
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
