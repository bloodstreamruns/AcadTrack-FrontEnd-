import { useState } from 'react';
import {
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

export default function InicioSesion({ navigation, route }) {
  const { solicitarPin, iniciarSesion } = useAutenticacion();
  const [correo, setCorreo] = useState(route.params?.correo || '');
  const [contrasena, setContrasena] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [solicitandoPin, setSolicitandoPin] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [pinSolicitado, setPinSolicitado] = useState(false);

  async function pedirPin() {
    if (solicitandoPin || entrando) return;
    setError('');
    setPinSolicitado(false);
    setPin('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      setError('Ingresa un correo electrónico válido para recibir el PIN.');
      return;
    }

    setSolicitandoPin(true);
    try {
      await solicitarPin(correo);
      setPinSolicitado(true);
    } catch (errorSolicitud) {
      setError(errorSolicitud.message);
    } finally {
      setSolicitandoPin(false);
    }
  }

  async function entrar() {
    if (entrando) return;
    setError('');
    if (!pinSolicitado) {
      setError('Solicita primero el PIN que se enviará a tu correo.');
      return;
    }
    if (!contrasena) {
      setError('Ingresa tu contraseña.');
      return;
    }
    if (!/^\d{6}$/.test(pin)) {
      setError('Ingresa el PIN de seis dígitos que recibiste por correo.');
      return;
    }

    setEntrando(true);
    try {
      await iniciarSesion(correo, contrasena, pin);
    } catch (errorInicio) {
      setError(errorInicio.message);
    } finally {
      setEntrando(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.contenido}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.marca}>
            <View style={styles.iconoMarca}>
              <Text style={styles.iconoGraduacion}>🎓</Text>
            </View>
            <Text style={styles.nombreMarca}>Mi Agenda Universitaria</Text>
            <Text style={styles.subtituloMarca}>CampusConnect</Text>
          </View>

          <View style={styles.formulario}>
            <Text style={styles.bienvenida}>Bienvenido</Text>
            <Text style={styles.instruccion}>
              Ingresa tus datos para continuar
            </Text>

            <Text style={styles.etiqueta}>Correo electrónico</Text>
            <TextInput
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              onChangeText={(valor) => {
                setCorreo(valor);
                setPin('');
                setPinSolicitado(false);
                setError('');
              }}
              editable={!solicitandoPin && !entrando}
              placeholder="estudiante@universidad.edu"
              placeholderTextColor="#9AA6B2"
              returnKeyType="next"
              style={styles.campo}
              value={correo}
            />

            <Text style={styles.etiqueta}>Contraseña</Text>
            <TextInput
              autoCapitalize="none"
              autoComplete="current-password"
              onChangeText={(valor) => {
                setContrasena(valor);
                setError('');
              }}
              onSubmitEditing={pedirPin}
              placeholder="Ingresa tu contraseña"
              placeholderTextColor="#9AA6B2"
              returnKeyType="done"
              secureTextEntry
              style={styles.campo}
              value={contrasena}
            />

            <Pressable
              accessibilityRole="button"
              onPress={pedirPin}
              disabled={solicitandoPin || entrando}
              style={styles.botonSecundario}
            >
              <Text style={styles.textoBotonSecundario}>
                {solicitandoPin ? 'Enviando PIN...' : 'Solicitar PIN'}
              </Text>
            </Pressable>

            {pinSolicitado ? (
              <View style={styles.avisoDemo}>
                <Text style={styles.textoAvisoDemo}>
                  Revisa tu correo electrónico
                </Text>
                <Text style={styles.detalleAvisoDemo}>
                  Se envió un PIN de seis dígitos a la cuenta registrada.
                </Text>
              </View>
            ) : null}

            <Text style={styles.etiqueta}>PIN de seis dígitos</Text>
            <TextInput
              accessibilityLabel="PIN de seis dígitos"
              keyboardType="number-pad"
              maxLength={6}
              onChangeText={(valor) => {
                setPin(valor.replace(/\D/g, '').slice(0, 6));
                setError('');
              }}
              editable={pinSolicitado && !entrando}
              placeholder="000000"
              placeholderTextColor="#9AA6B2"
              style={[styles.campo, styles.campoPin]}
              value={pin}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable
              accessibilityRole="button"
              onPress={entrar}
              disabled={entrando || !pinSolicitado}
              style={[
                styles.botonPrincipal,
                (entrando || !pinSolicitado) && styles.botonDeshabilitado,
              ]}
            >
              <Text style={styles.textoBotonPrincipal}>
                {entrando ? 'Iniciando sesión...' : 'Iniciar sesión'}
              </Text>
            </Pressable>

            <View style={styles.filaRegistro}>
              <Text style={styles.textoRegistro}>¿No tienes una cuenta?</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate('Registro')}
                hitSlop={8}
              >
                <Text style={styles.enlaceRegistro}> Regístrate</Text>
              </Pressable>
            </View>

            <Text style={styles.notaDemo}>
              La cuenta y la sesión se verifican mediante la API.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: colores.blanco, flex: 1 },
  flex: { flex: 1 },
  contenido: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 28,
  },
  marca: { alignItems: 'center', marginBottom: 34 },
  iconoMarca: {
    alignItems: 'center',
    backgroundColor: colores.azulClaro,
    borderRadius: 38,
    height: 76,
    justifyContent: 'center',
    marginBottom: 12,
    width: 76,
  },
  iconoGraduacion: { color: colores.azulOscuro, fontSize: 36, fontWeight: '800' },
  nombreMarca: { color: colores.azulOscuro, fontSize: 22, fontWeight: '800' },
  subtituloMarca: { color: colores.textoSecundario, fontSize: 12, marginTop: 4 },
  formulario: { width: '100%' },
  bienvenida: { color: colores.texto, fontSize: 25, fontWeight: '800' },
  instruccion: { color: colores.textoSecundario, fontSize: 14, marginBottom: 23, marginTop: 5 },
  etiqueta: { color: colores.texto, fontSize: 13, fontWeight: '700', marginBottom: 7, marginTop: 12 },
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
  campoPin: { letterSpacing: 8, textAlign: 'center' },
  botonSecundario: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    backgroundColor: colores.azulClaro,
    borderRadius: 10,
    marginTop: 12,
    minHeight: 43,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  textoBotonSecundario: { color: colores.azulOscuro, fontSize: 13, fontWeight: '700' },
  avisoDemo: {
    backgroundColor: '#EFF6FF',
    borderColor: '#D5E5F8',
    borderRadius: 11,
    borderWidth: 1,
    marginTop: 12,
    padding: 12,
  },
  textoAvisoDemo: { color: colores.texto, fontSize: 13, fontWeight: '600' },
  codigoPin: { color: colores.azulOscuro, fontSize: 16, fontWeight: '800', letterSpacing: 2 },
  detalleAvisoDemo: { color: colores.textoSecundario, fontSize: 11, lineHeight: 16, marginTop: 4 },
  error: { color: '#B54747', fontSize: 12, marginTop: 9 },
  botonPrincipal: {
    alignItems: 'center',
    backgroundColor: '#203E83',
    borderRadius: 12,
    justifyContent: 'center',
    marginTop: 18,
    minHeight: 52,
  },
  botonDeshabilitado: { opacity: 0.55 },
  textoBotonPrincipal: { color: colores.blanco, fontSize: 15, fontWeight: '800' },
  filaRegistro: { alignItems: 'center', flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  textoRegistro: { color: colores.textoSecundario, fontSize: 13 },
  enlaceRegistro: { color: colores.azulOscuro, fontSize: 13, fontWeight: '800' },
  notaDemo: { color: colores.textoSecundario, fontSize: 10, lineHeight: 15, marginTop: 22, textAlign: 'center' },
});
