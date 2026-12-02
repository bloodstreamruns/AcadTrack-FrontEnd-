import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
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
import { solicitudApi } from '../../configuracion/api';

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
  const [carreras, setCarreras] = useState([]);
  const [carreraId, setCarreraId] = useState('');
  const [selectorCarreraVisible, setSelectorCarreraVisible] = useState(false);
  const [cargandoCarreras, setCargandoCarreras] = useState(true);

  useEffect(() => {
    let activa = true;
    solicitudApi('/autenticacion/carreras-registro')
      .then((resultado) => {
        if (activa) setCarreras(resultado);
      })
      .catch((errorCarreras) => {
        if (activa) setError(errorCarreras.message);
      })
      .finally(() => {
        if (activa) setCargandoCarreras(false);
      });

    return () => {
      activa = false;
    };
  }, []);

  async function crearCuenta() {
    if (creando) return;
    setError('');
    if (
      !primerNombre.trim() ||
      !primerApellido.trim() ||
      !correo.trim() ||
      !identidad.trim() ||
      !cuenta.trim() ||
      !contrasena ||
      !confirmacion ||
      !carreraId
    ) {
      setError('Completa todos los campos.');
      return;
    }
    if (!/^\d{13}$/.test(identidad)) {
      setError('La identidad debe contener exactamente 13 dígitos.');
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
        carreraId: Number(carreraId),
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

          <Text style={styles.etiqueta}>Primer nombre</Text>
          <TextInput
            autoCapitalize="words"
            autoComplete="name"
            onChangeText={setPrimerNombre}
            placeholder="Tu primer nombre"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={primerNombre}
          />

          <Text style={styles.etiqueta}>Segundo nombre (opcional)</Text>
          <TextInput
            autoCapitalize="words"
            onChangeText={setSegundoNombre}
            placeholder="Segundo nombre"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={segundoNombre}
          />

          <Text style={styles.etiqueta}>Primer apellido</Text>
          <TextInput
            autoCapitalize="words"
            onChangeText={setPrimerApellido}
            placeholder="Tu primer apellido"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={primerApellido}
          />

          <Text style={styles.etiqueta}>Segundo apellido (opcional)</Text>
          <TextInput
            autoCapitalize="words"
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
            onChangeText={setCuenta}
            placeholder="Tu número de cuenta"
            placeholderTextColor="#9AA6B2"
            style={styles.campo}
            value={cuenta}
          />

          <Text style={styles.etiqueta}>Carrera</Text>
          <Pressable
            accessibilityRole="button"
            disabled={cargandoCarreras || carreras.length === 0}
            onPress={() => setSelectorCarreraVisible(true)}
            style={styles.campo}
          >
            <Text style={styles.textoCarrera}>
              {cargandoCarreras
                ? 'Cargando carreras...'
                : carreras.find((carrera) => String(carrera.id) === carreraId)?.nombre ||
                  (carreras.length ? 'Selecciona tu carrera' : 'No hay carreras disponibles')}
            </Text>
          </Pressable>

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
      <Modal
        animationType="slide"
        onRequestClose={() => setSelectorCarreraVisible(false)}
        transparent
        visible={selectorCarreraVisible}
      >
        <View style={styles.fondoSelector}>
          <View style={styles.contenidoSelector}>
            <Text style={styles.tituloSelector}>Selecciona tu carrera</Text>
            <ScrollView>
              {carreras.map((carrera) => (
                <Pressable
                  accessibilityRole="button"
                  key={carrera.id}
                  onPress={() => {
                    setCarreraId(String(carrera.id));
                    setSelectorCarreraVisible(false);
                  }}
                  style={styles.opcionCarrera}
                >
                  <Text style={styles.nombreCarrera}>{carrera.nombre}</Text>
                  <Text style={styles.gradoCarrera}>{carrera.grado}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable onPress={() => setSelectorCarreraVisible(false)}>
              <Text style={styles.cerrarSelector}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
  textoCarrera: { color: colores.texto, fontSize: 15, paddingVertical: 14 },
  fondoSelector: {
    backgroundColor: '#00000066',
    flex: 1,
    justifyContent: 'flex-end',
  },
  contenidoSelector: {
    backgroundColor: colores.blanco,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '75%',
    padding: 22,
  },
  tituloSelector: { color: colores.texto, fontSize: 18, fontWeight: '800', marginBottom: 12 },
  opcionCarrera: { borderBottomColor: colores.borde, borderBottomWidth: 1, paddingVertical: 14 },
  nombreCarrera: { color: colores.texto, fontSize: 15, fontWeight: '700' },
  gradoCarrera: { color: colores.textoSecundario, fontSize: 12, marginTop: 4 },
  cerrarSelector: { color: colores.azul, fontSize: 14, fontWeight: '700', paddingTop: 16, textAlign: 'center' },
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
