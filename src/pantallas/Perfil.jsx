import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FilaDato from '../componenetes/perfil/FilaDato';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import TarjetaSeccion from '../componenetes/perfil/TarjetaSeccion';
import colores from '../componenetes/plantillas/colores';
import { useAutenticacion } from '../componenetes/inicio-de-sesion/AutenticacionContext';

export default function Perfil() {
  const { usuarioActual, cerrarSesion } = useAutenticacion();
  const iniciales = (usuarioActual?.nombre || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('');
  const estudiante = usuarioActual?.estudiante;
  const nombreEstudiante = estudiante
    ? [
      estudiante.primerNombre,
      estudiante.segundoNombre,
      estudiante.primerApellido,
      estudiante.segundoApellido,
    ].filter(Boolean).join(' ')
    : usuarioActual?.nombre || '';

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.encabezado}>
          <Text style={styles.marca}>HOMEROOM</Text>
          <Text style={styles.titulo}>Mi perfil</Text>
          <Text style={styles.subtitulo}>Tu información personal y académica.</Text>
        </View>

        <View style={styles.perfil}>
          <View style={styles.foto}>
            <Text style={styles.iniciales}>{iniciales}</Text>
            <View style={styles.estadoFoto} />
          </View>
          <Text style={styles.nombre}>{usuarioActual?.nombre}</Text>
          <Text style={styles.rol}>{usuarioActual?.rol || 'Estudiante'}</Text>
          <View style={styles.estadoCuenta}>
            <View style={styles.puntoEstado} />
            <Text style={styles.textoEstado}>Cuenta activa</Text>
          </View>
        </View>

        <TarjetaSeccion icono="○" titulo="Información personal">
          <FilaDato etiqueta="Nombres y apellidos" valor={nombreEstudiante} />
          <FilaDato etiqueta="Número de identidad" valor={estudiante?.identidad || 'Sin registrar'} />
          <FilaDato
            etiqueta="Correo electrónico"
            valor={usuarioActual?.correoElectronico || usuarioActual?.correo || ''}
            ultimo
          />
        </TarjetaSeccion>

        <TarjetaSeccion icono="▤" titulo="Información académica">
          <FilaDato etiqueta="Número de cuenta" valor={estudiante?.cuenta || 'Sin registrar'} />
          <FilaDato etiqueta="Carrera" valor={estudiante?.carrera?.nombre || 'Sin asignar'} />
          <FilaDato etiqueta="Rol" valor={usuarioActual?.rol || 'Estudiante'} />
          <FilaDato etiqueta="Estado de la cuenta" valor={estudiante?.estado === false ? 'Inactiva' : 'Activa'} ultimo />
        </TarjetaSeccion>

        <Pressable
          accessibilityRole="button"
          onPress={() =>
            Alert.alert(
              'Editar perfil',
              'La edición estará disponible cuando se conecte el backend y se definan los campos autorizados.',
            )
          }
          style={styles.botonEditar}
        >
          <Text style={styles.textoBotonEditar}>Editar perfil</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => cerrarSesion()}
          style={styles.botonCerrar}
        >
          <Text style={styles.textoBotonCerrar}>Cerrar sesión</Text>
        </Pressable>
      </ScrollView>
      <NavegacionInferior />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colores.fondo,
  },
  contenido: {
    paddingBottom: 22,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  encabezado: {
    marginBottom: 20,
  },
  marca: {
    color: colores.azul,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  titulo: {
    color: colores.texto,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitulo: {
    color: colores.textoSecundario,
    fontSize: 13,
    marginTop: 5,
  },
  perfil: {
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  foto: {
    alignItems: 'center',
    backgroundColor: colores.azulOscuro,
    borderColor: '#D5E5F8',
    borderRadius: 39,
    borderWidth: 4,
    height: 78,
    justifyContent: 'center',
    marginBottom: 12,
    position: 'relative',
    width: 78,
  },
  iniciales: {
    color: colores.blanco,
    fontSize: 22,
    fontWeight: '700',
  },
  estadoFoto: {
    backgroundColor: colores.verde,
    borderColor: colores.blanco,
    borderRadius: 7,
    borderWidth: 2,
    bottom: 0,
    height: 14,
    position: 'absolute',
    right: 0,
    width: 14,
  },
  nombre: {
    color: colores.texto,
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
  },
  rol: {
    color: colores.textoSecundario,
    fontSize: 13,
    marginTop: 5,
  },
  estadoCuenta: {
    alignItems: 'center',
    backgroundColor: '#E5F5EE',
    borderRadius: 20,
    flexDirection: 'row',
    marginTop: 11,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  puntoEstado: {
    backgroundColor: colores.verde,
    borderRadius: 4,
    height: 7,
    marginRight: 6,
    width: 7,
  },
  textoEstado: {
    color: '#287A56',
    fontSize: 11,
    fontWeight: '700',
  },
  botonEditar: {
    alignItems: 'center',
    backgroundColor: colores.azul,
    borderRadius: 14,
    marginTop: 2,
    paddingVertical: 14,
  },
  textoBotonEditar: {
    color: colores.blanco,
    fontSize: 14,
    fontWeight: '700',
  },
  botonCerrar: {
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 10,
    paddingVertical: 13,
  },
  textoBotonCerrar: {
    color: '#B54747',
    fontSize: 14,
    fontWeight: '700',
  },
});
