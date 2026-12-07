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

const gradosCarrera = ['Licenciatura', 'Maestría', 'Doctorado'];

export default function Registro({ navigation }) {
  const { registrar } = useAutenticacion();
  const [primerNombre, setPrimerNombre] = useState('');
  const [segundoNombre, setSegundoNombre] = useState('');
  const [primerApellido, setPrimerApellido] = useState('');
  const [segundoApellido, setSegundoApellido] = useState('');
  const [correo, setCorreo] = useState('');
  const [identidad, setIdentidad] = useState('');
  const [cuenta, setCuenta] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [error, setError] = useState('');
  const [creando, setCreando] = useState(false);
  const [codigoCarrera, setCodigoCarrera] = useState('');
  const [nombreCarrera, setNombreCarrera] = useState('');
  const [gradoCarrera, setGradoCarrera] = useState('');
  const [descripcionCarrera, setDescripcionCarrera] = useState('');

  async function crearCuenta() {
    if (creando) return;
    console.info('[Registro] Acción: crear cuenta.');
    setError('');
    if (!codigoCarrera.trim() || !nombreCarrera.trim() || !gradoCarrera) {
      const mensaje = 'Completa el código, nombre y grado de la carrera.';
      console.warn(`[Registro] Validación: ${mensaje}`);
      setError(mensaje);
      return;
    }

    if (
      !primerNombre.trim() ||
      !primerApellido.trim() ||
      !correo.trim() ||
      !identidad.trim() ||
      !cuenta.trim() ||
      !contrasena ||
      !confirmacion
    ) {
      const mensaje = 'Completa todos los campos.';
      console.warn(`[Registro] Validación: ${mensaje}`);
      setError(mensaje);
      return;
    }
    if (!/^\d{13}$/.test(identidad)) {
      const mensaje = 'La identidad debe contener exactamente 13 dígitos.';
      console.warn(`[Registro] Validación: ${mensaje}`);
      setError(mensaje);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      const mensaje = 'Ingresa un correo electrónico válido.';
      console.warn(`[Registro] Validación: ${mensaje}`);
      setError(mensaje);
      return;
    }
    if (contrasena.length < 8) {
      const mensaje = 'La contraseña debe tener al menos ocho caracteres.';
      console.warn(`[Registro] Validación: ${mensaje}`);
      setError(mensaje);
      return;
    }
    if (contrasena !== confirmacion) {
      const mensaje = 'Las contraseñas no coinciden.';
      console.warn(`[Registro] Validación: ${mensaje}`);
      setError(mensaje);
      return;
    }

    setCreando(true);
    try {
      const nombre = [
        primerNombre,
        segundoNombre,
        primerApellido,
        segundoApellido,
      ].filter((parte) => parte.trim()).join(' ');
      await registrar({
        nombre,
        correoElectronico: correo.trim().toLowerCase(),
        contrasena,
        identidad,
        cuenta: cuenta.trim(),
        primerNombre: primerNombre.trim(),
        segundoNombre: segundoNombre.trim() || null,
        primerApellido: primerApellido.trim(),
        segundoApellido: segundoApellido.trim() || null,
        carreraNueva: {
          codigo: codigoCarrera.trim().toUpperCase(),
          nombre: nombreCarrera.trim(),
          grado: gradoCarrera,
          descripcion: descripcionCarrera.trim() || null,
        },
      });
      navigation.replace('InicioSesion', { correo: correo.trim() });
    } catch (error) {
      setError(error.message);
    } finally {
      setCreando(false);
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

          <Text style={styles.etiqueta}>Primer nombre</Text>
          <TextInput
            autoCapitalize="words"
            autoComplete="name"
            maxLength={50}
            onChangeText={setPrimerNombre}
            placeholder="Tu primer nombre"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={primerNombre}
          />

          <Text style={styles.etiqueta}>Segundo nombre (opcional)</Text>
          <TextInput
            autoCapitalize="words"
            maxLength={50}
            onChangeText={setSegundoNombre}
            placeholder="Segundo nombre"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={segundoNombre}
          />

          <Text style={styles.etiqueta}>Primer apellido</Text>
          <TextInput
            autoCapitalize="words"
            maxLength={50}
            onChangeText={setPrimerApellido}
            placeholder="Tu primer apellido"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={primerApellido}
          />

          <Text style={styles.etiqueta}>Segundo apellido (opcional)</Text>
          <TextInput
            autoCapitalize="words"
            maxLength={50}
            onChangeText={setSegundoApellido}
            placeholder="Segundo apellido"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={segundoApellido}
          />

          <Text style={styles.etiqueta}>Correo electrónico</Text>
          <TextInput
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            maxLength={100}
            onChangeText={setCorreo}
            placeholder="estudiante@universidad.edu"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={correo}
          />

          <Text style={styles.etiqueta}>Número de identidad (13 dígitos)</Text>
          <TextInput
            keyboardType="number-pad"
            maxLength={13}
            onChangeText={(valor) => setIdentidad(valor.replace(/\D/g, ''))}
            placeholder="0000000000000"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={identidad}
          />

          <Text style={styles.etiqueta}>Número de cuenta</Text>
          <TextInput
            autoCapitalize="characters"
            maxLength={20}
            onChangeText={setCuenta}
            placeholder="Tu número de cuenta"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={cuenta}
          />

          <Text style={styles.etiqueta}>Carrera</Text>
          <Text style={styles.infoCarrera}>
            Ingresa los datos de tu carrera; se guardarán en la API con tu cuenta.
          </Text>
          <Text style={styles.etiqueta}>Código de la carrera *</Text>
          <TextInput
            autoCapitalize="characters"
            maxLength={10}
            onChangeText={setCodigoCarrera}
            placeholder="Máximo 10 caracteres"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={codigoCarrera}
          />
          <Text style={styles.etiqueta}>Nombre de la carrera *</Text>
          <TextInput
            autoCapitalize="words"
            maxLength={100}
            onChangeText={setNombreCarrera}
            placeholder="Nombre de la carrera"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={nombreCarrera}
          />
          <Text style={styles.etiqueta}>Grado académico *</Text>
          <View style={styles.filaGrados}>
            {gradosCarrera.map((grado) => (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: gradoCarrera === grado }}
                key={grado}
                onPress={() => setGradoCarrera(grado)}
                style={[
                  styles.opcionGrado,
                  gradoCarrera === grado && styles.opcionGradoSeleccionada,
                ]}
              >
                <Text
                  style={[
                    styles.textoGrado,
                    gradoCarrera === grado && styles.textoGradoSeleccionado,
                  ]}
                >
                  {grado}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.etiqueta}>Descripción (opcional)</Text>
          <TextInput
            maxLength={2000}
            multiline
            onChangeText={setDescripcionCarrera}
            placeholder="Describe brevemente la carrera"
            placeholderTextColor="#9AA6B2"
            style={[styles.campo, styles.campoMultilinea]}
            value={descripcionCarrera}
          />

          <Text style={styles.etiqueta}>Contraseña</Text>
          <TextInput
            autoCapitalize="none"
            autoComplete="new-password"
            maxLength={128}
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
            maxLength={128}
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
            disabled={creando}
            style={styles.botonPrincipal}
          >
            <Text style={styles.textoBoton}>
              {creando ? 'Creando cuenta...' : 'Crear cuenta'}
            </Text>
          </Pressable>

          <View style={styles.nota}>
            <Text style={styles.textoNota}>
              Se crearán tu cuenta y tu perfil de estudiante en la base de datos.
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
  campoMultilinea: { minHeight: 90, paddingVertical: 12, textAlignVertical: 'top' },
  infoCarrera: {
    backgroundColor: colores.azulClaro,
    borderRadius: 10,
    color: colores.textoSecundario,
    fontSize: 12,
    lineHeight: 17,
    padding: 12,
  },
  filaGrados: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcionGrado: {
    borderColor: colores.borde,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  opcionGradoSeleccionada: { backgroundColor: colores.azul, borderColor: colores.azul },
  textoGrado: { color: colores.textoSecundario, fontSize: 12, fontWeight: '600' },
  textoGradoSeleccionado: { color: colores.blanco },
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
