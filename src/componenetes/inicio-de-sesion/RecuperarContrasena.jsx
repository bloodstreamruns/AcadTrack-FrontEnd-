import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAutenticacion } from './AutenticacionContext';
import colores from '../plantillas/colores';

export default function RecuperarContrasena({ navigation, route }) {
  const { solicitarRecuperacion, restablecerContrasena } = useAutenticacion();
  const [correo, setCorreo] = useState(route.params?.correo || '');
  const [pin, setPin] = useState('');
  const [nuevaContrasena, setNuevaContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [codigoSolicitado, setCodigoSolicitado] = useState(false);
  const [procesando, setProcesando] = useState(false);

  async function enviarCodigo() {
    if (procesando) return;
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }

    setProcesando(true);
    try {
      setPin('');
      const respuesta = await solicitarRecuperacion(correo);
      setCodigoSolicitado(true);
      setMensaje(respuesta?.mensaje
        || 'Si el correo está asociado a una cuenta activa, recibirá un código de recuperación.');
    } catch (errorSolicitud) {
      setError(errorSolicitud.message);
    } finally {
      setProcesando(false);
    }
  }

  async function guardarContrasena() {
    if (procesando) return;
    setError('');
    if (!/^\d{6}$/.test(pin)) {
      setError('Ingresa el código de seis dígitos recibido por correo.');
      return;
    }
    if (nuevaContrasena.length < 8 || nuevaContrasena.length > 128) {
      setError('La nueva contraseña debe tener entre 8 y 128 caracteres.');
      return;
    }
    if (nuevaContrasena !== confirmacion) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setProcesando(true);
    try {
      await restablecerContrasena(correo, pin, nuevaContrasena);
      Alert.alert(
        'Contraseña actualizada',
        'Ya puedes iniciar sesión con tu nueva contraseña.',
        [{ text: 'Continuar', onPress: () => navigation.replace('InicioSesion', { correo }) }],
      );
    } catch (errorRestablecimiento) {
      setError(errorRestablecimiento.message);
    } finally {
      setProcesando(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.contenido}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.encabezado}>
            <Text style={styles.titulo}>Recuperar contraseña</Text>
            <Text style={styles.subtitulo}>
              Te enviaremos un código temporal al correo asociado a tu cuenta.
            </Text>
          </View>

          <Text style={styles.etiqueta}>Correo electrónico</Text>
          <TextInput
            autoCapitalize="none"
            autoComplete="email"
            editable={!procesando && !codigoSolicitado}
            keyboardType="email-address"
            onChangeText={(valor) => {
              setCorreo(valor);
              setError('');
            }}
            placeholder="estudiante@universidad.edu"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={correo}
          />

          <Pressable
            accessibilityRole="button"
            disabled={procesando}
            onPress={enviarCodigo}
            style={[styles.boton, procesando && styles.botonDeshabilitado]}
          >
            <Text style={styles.textoBoton}>
              {procesando ? 'Enviando código...' : codigoSolicitado ? 'Enviar otro código' : 'Enviar código'}
            </Text>
          </Pressable>

          {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}

          {codigoSolicitado ? (
            <>
              <Text style={styles.etiqueta}>Código de seis dígitos</Text>
              <TextInput
                accessibilityLabel="Código de recuperación"
                autoComplete="one-time-code"
                keyboardType="number-pad"
                maxLength={6}
                onChangeText={(valor) => {
                  setPin(valor.replace(/\D/g, '').slice(0, 6));
                  setError('');
                }}
                placeholder="000000"
                placeholderTextColor="#9AA6B2"
                style={[styles.campo, styles.campoCodigo]}
                value={pin}
              />
              <Text style={styles.etiqueta}>Nueva contraseña</Text>
              <TextInput
                autoCapitalize="none"
                autoComplete="new-password"
                maxLength={128}
                onChangeText={setNuevaContrasena}
                placeholder="Mínimo 8 caracteres"
                placeholderTextColor="#9AA6B2"
                secureTextEntry
                style={styles.campo}
                value={nuevaContrasena}
              />
              <Text style={styles.etiqueta}>Confirmar nueva contraseña</Text>
              <TextInput
                autoCapitalize="none"
                autoComplete="new-password"
                maxLength={128}
                onChangeText={setConfirmacion}
                onSubmitEditing={guardarContrasena}
                placeholder="Repite la nueva contraseña"
                placeholderTextColor="#9AA6B2"
                returnKeyType="done"
                secureTextEntry
                style={styles.campo}
                value={confirmacion}
              />
              <Pressable
                accessibilityRole="button"
                disabled={procesando}
                onPress={guardarContrasena}
                style={[styles.boton, procesando && styles.botonDeshabilitado]}
              >
                <Text style={styles.textoBoton}>
                  {procesando ? 'Actualizando...' : 'Guardar nueva contraseña'}
                </Text>
              </Pressable>
            </>
          ) : null}

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.goBack()}
            style={styles.enlaceVolver}
          >
            <Text style={styles.textoVolver}>Volver al inicio de sesión</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: colores.blanco, flex: 1 },
  flex: { flex: 1 },
  contenido: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 28 },
  encabezado: { marginBottom: 18 },
  titulo: { color: colores.texto, fontSize: 24, fontWeight: '800' },
  subtitulo: { color: colores.textoSecundario, fontSize: 14, lineHeight: 20, marginTop: 7 },
  etiqueta: { color: colores.texto, fontSize: 13, fontWeight: '700', marginBottom: 7, marginTop: 14 },
  campo: {
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 12,
    borderWidth: 1,
    color: colores.texto,
    fontSize: 15,
    minHeight: 50,
    paddingHorizontal: 14,
  },
  campoCodigo: { letterSpacing: 8, textAlign: 'center' },
  boton: {
    alignItems: 'center',
    backgroundColor: '#203E83',
    borderRadius: 12,
    justifyContent: 'center',
    marginTop: 18,
    minHeight: 52,
  },
  botonDeshabilitado: { opacity: 0.55 },
  textoBoton: { color: colores.blanco, fontSize: 14, fontWeight: '800' },
  mensaje: { color: colores.textoSecundario, fontSize: 12, lineHeight: 18, marginTop: 12 },
  error: { color: '#B54747', fontSize: 12, lineHeight: 18, marginTop: 12 },
  enlaceVolver: { alignSelf: 'center', marginTop: 22, paddingVertical: 8 },
  textoVolver: { color: colores.azulOscuro, fontSize: 13, fontWeight: '700' },
});
