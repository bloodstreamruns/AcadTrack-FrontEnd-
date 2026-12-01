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

export default function Registro({ navigation }) {
  const { registrar } = useAutenticacion();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [error, setError] = useState('');

  function crearCuenta() {
    setError('');
    if (!nombre.trim() || !correo.trim() || !contrasena || !confirmacion) {
      setError('Completa todos los campos.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }
    if (contrasena.length < 8) {
      setError('La contraseña debe tener al menos ocho caracteres.');
      return;
    }
    if (contrasena !== confirmacion) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    const mensajeError = registrar({ nombre, correo, contrasena });
    if (mensajeError) {
      setError(mensajeError);
      return;
    }

    navigation.replace('InicioSesion', { correo: correo.trim() });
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
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.goBack()}
            style={styles.volver}
          >
            <Text style={styles.textoVolver}>‹  Volver</Text>
          </Pressable>

          <View style={styles.encabezado}>
            <Text style={styles.marca}>CampusConnect</Text>
            <Text style={styles.titulo}>Crear cuenta</Text>
            <Text style={styles.subtitulo}>
              Regístrate para empezar a organizar tu vida universitaria.
            </Text>
          </View>

          <Text style={styles.etiqueta}>Nombre completo</Text>
          <TextInput
            autoCapitalize="words"
            autoComplete="name"
            onChangeText={setNombre}
            placeholder="Tu nombre y apellido"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={nombre}
          />

          <Text style={styles.etiqueta}>Correo electrónico</Text>
          <TextInput
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            onChangeText={setCorreo}
            placeholder="estudiante@universidad.edu"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={correo}
          />

          <Text style={styles.etiqueta}>Contraseña</Text>
          <TextInput
            autoCapitalize="none"
            autoComplete="new-password"
            onChangeText={setContrasena}
            placeholder="Mínimo 8 caracteres"
            placeholderTextColor="#9AA6B2"
            secureTextEntry
            style={styles.campo}
            value={contrasena}
          />

          <Text style={styles.etiqueta}>Confirmar contraseña</Text>
          <TextInput
            autoCapitalize="none"
            autoComplete="new-password"
            onChangeText={setConfirmacion}
            onSubmitEditing={crearCuenta}
            placeholder="Repite tu contraseña"
            placeholderTextColor="#9AA6B2"
            returnKeyType="done"
            secureTextEntry
            style={styles.campo}
            value={confirmacion}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            accessibilityRole="button"
            onPress={crearCuenta}
            style={styles.botonPrincipal}
          >
            <Text style={styles.textoBoton}>Crear cuenta</Text>
          </Pressable>

          <View style={styles.nota}>
            <Text style={styles.textoNota}>
              Registro de demostración: por ahora la cuenta existe solo mientras la app permanezca abierta.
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
  contenido: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  volver: { alignSelf: 'flex-start', marginBottom: 24, paddingVertical: 6 },
  textoVolver: { color: colores.azulOscuro, fontSize: 14, fontWeight: '700' },
  encabezado: { marginBottom: 20 },
  marca: { color: colores.azul, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  titulo: { color: colores.texto, fontSize: 26, fontWeight: '800', marginTop: 8 },
  subtitulo: { color: colores.textoSecundario, fontSize: 13, lineHeight: 19, marginTop: 5 },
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
  error: { color: '#B54747', fontSize: 12, marginTop: 10 },
  botonPrincipal: {
    alignItems: 'center',
    backgroundColor: '#203E83',
    borderRadius: 12,
    justifyContent: 'center',
    marginTop: 20,
    minHeight: 52,
  },
  textoBoton: { color: colores.blanco, fontSize: 15, fontWeight: '800' },
  nota: { backgroundColor: colores.azulClaro, borderRadius: 10, marginTop: 18, padding: 12 },
  textoNota: { color: colores.textoSecundario, fontSize: 11, lineHeight: 17, textAlign: 'center' },
});
