import { useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import FilaDato from '../componenetes/perfil/FilaDato';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import TarjetaSeccion from '../componenetes/perfil/TarjetaSeccion';
import colores from '../componenetes/plantillas/colores';
import { useAutenticacion } from '../componenetes/inicio-de-sesion/AutenticacionContext';
import {
  BotonAccion,
  CampoFormulario,
  ModalFormulario,
} from '../componenetes/plantillas/ComponentesAcademicos';
import { API_URL, apiCliente, apiClienteArchivos } from '../configuracion/api';

export default function Perfil() {
  const { usuarioActual, cerrarSesion, actualizarEstudiante } = useAutenticacion();
  const [fotoUri, setFotoUri] = useState(null);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [modalEditarVisible, setModalEditarVisible] = useState(false);
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [primerNombre, setPrimerNombre] = useState('');
  const [segundoNombre, setSegundoNombre] = useState('');
  const [primerApellido, setPrimerApellido] = useState('');
  const [segundoApellido, setSegundoApellido] = useState('');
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
  const estadoCuenta = estudiante?.estado ?? usuarioActual?.estado;
  const etiquetaEstadoCuenta = estadoCuenta === true
    ? 'Cuenta activa'
    : estadoCuenta === false
      ? 'Cuenta inactiva'
      : 'Estado no disponible';
  const imagenPerfil = fotoUri || (estudiante?.imagen
    ? `${API_URL}/imagenes/${encodeURIComponent(estudiante.imagen)}`
    : null);

  function abrirEditorPerfil() {
    if (!estudiante?.id) {
      Alert.alert('Perfil de estudiante requerido', 'No se encontró el perfil que se debe actualizar.');
      return;
    }
    setPrimerNombre(estudiante.primerNombre || '');
    setSegundoNombre(estudiante.segundoNombre || '');
    setPrimerApellido(estudiante.primerApellido || '');
    setSegundoApellido(estudiante.segundoApellido || '');
    setModalEditarVisible(true);
  }

  async function guardarPerfil() {
    const campos = [
      [primerNombre, 'El primer nombre'],
      [primerApellido, 'El primer apellido'],
    ];
    const campoInvalido = campos.find(([valor]) => valor.trim().length < 2 || valor.trim().length > 50);
    if (campoInvalido) {
      Alert.alert('Nombre inválido', `${campoInvalido[1]} debe tener entre 2 y 50 caracteres.`);
      return;
    }
    if ([segundoNombre, segundoApellido].some(
      (valor) => valor.trim().length === 1 || valor.trim().length > 50,
    )) {
      Alert.alert('Nombre inválido', 'Los segundos nombres y apellidos deben tener entre 2 y 50 caracteres, o quedar vacíos.');
      return;
    }

    setGuardandoPerfil(true);
    try {
      const { data } = await apiCliente.put('/estudiantes/perfil', {
        primerNombre: primerNombre.trim(),
        segundoNombre: segundoNombre.trim() || null,
        primerApellido: primerApellido.trim(),
        segundoApellido: segundoApellido.trim() || null,
      });
      actualizarEstudiante(data);
      setModalEditarVisible(false);
      Alert.alert('Perfil actualizado', 'Tus nombres y apellidos se guardaron correctamente.');
    } catch (error) {
      const respuesta = error.response?.data;
      const errores = respuesta?.errors || respuesta?.errores;
      const detalle = Array.isArray(errores)
        ? errores.map((item) => item.msg).filter(Boolean).join('\n')
        : '';
      Alert.alert(
        'No se pudo actualizar el perfil',
        respuesta?.error || respuesta?.mensaje || detalle || error.message,
      );
    } finally {
      setGuardandoPerfil(false);
    }
  }

  async function cambiarFoto() {
    if (!estudiante?.id) {
      Alert.alert('Perfil de estudiante requerido', 'No se encontró el identificador de estudiante.');
      return;
    }

    try {
      const resultado = await DocumentPicker.getDocumentAsync({
        type: ['image/jpeg', 'image/png', 'image/jpg'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (resultado.canceled) return;

      const imagen = resultado.assets[0];
      const extension = imagen.name.toLowerCase().split('.').pop();
      const tipo = imagen.mimeType || (extension === 'png' ? 'image/png' : 'image/jpeg');
      if (!['image/jpeg', 'image/jpg', 'image/png'].includes(tipo.toLowerCase())) {
        Alert.alert('Formato no compatible', 'Selecciona una imagen JPEG, JPG o PNG.');
        return;
      }
      if (!Number.isFinite(imagen.size) || imagen.size <= 0 || imagen.size > 5 * 1024 * 1024) {
        Alert.alert('Tamaño de imagen inválido', 'La imagen debe pesar más de 0 y no superar 5 MB.');
        return;
      }

      setSubiendoFoto(true);
      const formData = new FormData();
      if (Platform.OS === 'web') {
        if (!imagen.file) {
          throw new Error('No se pudo leer la imagen seleccionada en el navegador.');
        }
        formData.append('imagen', imagen.file, imagen.name);
      } else {
        formData.append('imagen', {
          uri: imagen.uri,
          name: imagen.name,
          type: tipo,
        });
      }
      const { data } = await apiClienteArchivos.put(
        '/estudiantes/perfil/imagen',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      if (data.estudiante) actualizarEstudiante(data.estudiante);
      setFotoUri(imagen.uri);
      Alert.alert('Foto actualizada', 'La imagen del estudiante se guardó correctamente.');
    } catch (error) {
      Alert.alert(
        'No se pudo actualizar la foto',
        error.response?.data?.mensaje || error.response?.data?.error || error.message,
      );
    } finally {
      setSubiendoFoto(false);
    }
  }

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
          <Pressable
            accessibilityLabel={subiendoFoto ? 'Subiendo foto' : 'Cambiar foto del estudiante'}
            accessibilityRole="button"
            disabled={subiendoFoto || !estudiante?.id}
            onPress={cambiarFoto}
            style={styles.foto}
          >
            {imagenPerfil ? (
              <Image source={{ uri: imagenPerfil }} style={styles.fotoImagen} />
            ) : (
              <Text style={styles.iniciales}>{iniciales}</Text>
            )}
            {estadoCuenta !== undefined && estadoCuenta !== null ? (
              <View
                style={[
                  styles.estadoFoto,
                  estadoCuenta ? styles.estadoFotoActivo : styles.estadoFotoInactivo,
                ]}
              />
            ) : null}
          </Pressable>
          <Text style={styles.ayudaFoto}>
            {subiendoFoto ? 'Subiendo foto...' : 'Toca la foto para cambiarla (JPEG o PNG, máximo 5 MB)'}
          </Text>
          <Text style={styles.nombre}>{nombreEstudiante}</Text>
          <Text style={styles.rol}>{usuarioActual?.rol || 'Estudiante'}</Text>
          <View
            style={[
              styles.estadoCuenta,
              estadoCuenta === true && styles.estadoCuentaActivo,
              estadoCuenta === false && styles.estadoCuentaInactivo,
            ]}
          >
            <View
              style={[
                styles.puntoEstado,
                estadoCuenta === true && styles.puntoEstadoActivo,
                estadoCuenta === false && styles.puntoEstadoInactivo,
              ]}
            />
            <Text
              style={[
                styles.textoEstado,
                estadoCuenta === true && styles.textoEstadoActivo,
                estadoCuenta === false && styles.textoEstadoInactivo,
              ]}
            >
              {etiquetaEstadoCuenta}
            </Text>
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
          <FilaDato etiqueta="Rol" valor={usuarioActual?.rol || 'No disponible'} />
          <FilaDato etiqueta="Estado de la cuenta" valor={etiquetaEstadoCuenta} ultimo />
        </TarjetaSeccion>

        <Pressable
          accessibilityRole="button"
          onPress={abrirEditorPerfil}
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
      <ModalFormulario
        onClose={() => setModalEditarVisible(false)}
        titulo="Editar información personal"
        visible={modalEditarVisible}
      >
        <CampoFormulario
          etiqueta="Primer nombre *"
          maxLength={50}
          onChangeText={setPrimerNombre}
          valor={primerNombre}
        />
        <CampoFormulario
          etiqueta="Segundo nombre"
          maxLength={50}
          onChangeText={setSegundoNombre}
          valor={segundoNombre}
        />
        <CampoFormulario
          etiqueta="Primer apellido *"
          maxLength={50}
          onChangeText={setPrimerApellido}
          valor={primerApellido}
        />
        <CampoFormulario
          etiqueta="Segundo apellido"
          maxLength={50}
          onChangeText={setSegundoApellido}
          valor={segundoApellido}
        />
        <Text style={styles.ayudaEdicion}>
          La identidad, cuenta, correo, carrera y estado se mantienen protegidos.
        </Text>
        <BotonAccion
          deshabilitado={guardandoPerfil}
          onPress={guardarPerfil}
          texto={guardandoPerfil ? 'Guardando...' : 'Guardar cambios'}
        />
      </ModalFormulario>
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
  fotoImagen: {
    borderRadius: 35,
    height: 70,
    width: 70,
  },
  ayudaFoto: {
    color: colores.textoSecundario,
    fontSize: 10,
    marginBottom: 8,
    textAlign: 'center',
  },
  estadoFoto: {
    borderColor: colores.blanco,
    borderRadius: 7,
    borderWidth: 2,
    bottom: 0,
    height: 14,
    position: 'absolute',
    right: 0,
    width: 14,
  },
  estadoFotoActivo: { backgroundColor: colores.verde },
  estadoFotoInactivo: { backgroundColor: '#B54747' },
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
    backgroundColor: '#F1F3F5',
    borderRadius: 20,
    flexDirection: 'row',
    marginTop: 11,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  estadoCuentaActivo: { backgroundColor: '#E5F5EE' },
  estadoCuentaInactivo: { backgroundColor: '#FCE9E9' },
  puntoEstado: {
    backgroundColor: '#9AA6B2',
    borderRadius: 4,
    height: 7,
    marginRight: 6,
    width: 7,
  },
  puntoEstadoActivo: { backgroundColor: colores.verde },
  puntoEstadoInactivo: { backgroundColor: '#B54747' },
  textoEstado: {
    color: colores.textoSecundario,
    fontSize: 11,
    fontWeight: '700',
  },
  textoEstadoActivo: { color: '#287A56' },
  textoEstadoInactivo: { color: '#B54747' },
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
  ayudaEdicion: {
    color: colores.textoSecundario,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 14,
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
