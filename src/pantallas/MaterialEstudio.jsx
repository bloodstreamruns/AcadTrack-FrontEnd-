import React, { useEffect, useMemo, useState } from 'react';
import {
  Platform,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useAdministracionAcademica } from '../componenetes/administracionAcademica/AdministracionAcademicaContext';
import { API_URL, apiCliente, apiClienteArchivos } from '../configuracion/api';
import PestanasMaterial from '../componenetes/materialestudio/PestanasMaterial';
import TarjetaMaterial from '../componenetes/materialestudio/TarjetaMaterial';
import ModalMaterial from '../componenetes/materialestudio/ModalMaterial';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import colores from '../componenetes/plantillas/colores';

export default function MaterialEstudio() {
  const { asignaturas } = useAdministracionAcademica();
  const [materiales, setMateriales] = useState([]);
  const [errorApi, setErrorApi] = useState('');
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroAsignatura, setFiltroAsignatura] = useState('todas');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [categoriaActiva, setCategoriaActiva] = useState('apunte');
  const [modalVisible, setModalVisible] = useState(false);
  const [materialConsulta, setMaterialConsulta] = useState(null);

  const asignaturasEstudio = useMemo(() => asignaturas.map((asignatura) => ({
    id: String(asignatura.id),
    nombre: asignatura.nombre,
  })), [asignaturas]);

  const cargarMateriales = async () => {
    setCargando(true);
    try {
      const [{ data: apuntes }, { data: archivos }] = await Promise.all([
        apiCliente.get('/apuntes'),
        apiCliente.get('/archivos'),
      ]);
      const asignaturaNombre = (id) =>
        asignaturas.find((item) => String(item.id) === String(id))?.nombre || '';
      setMateriales([
        ...apuntes.map((apunte) => ({
          ...apunte,
          categoria: 'apunte',
          asignaturaNombre: asignaturaNombre(apunte.asignaturaId),
        })),
        ...archivos.map((archivo) => ({
          ...archivo,
          categoria: 'archivo',
          fecha: archivo.fechaSubida,
          asignaturaNombre: asignaturaNombre(archivo.asignaturaId),
          tipoDocumento: archivo.tipoDocumento === 'Presentación'
            ? 'PowerPoint'
            : archivo.tipoDocumento,
          tamanoMB: archivo.tamanoBytes
            ? Number((archivo.tamanoBytes / (1024 * 1024)).toFixed(2))
            : null,
        })),
      ]);
      setErrorApi('');
    } catch (error) {
      setErrorApi(error.response?.data?.error || error.response?.data?.mensaje || error.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarMateriales();
  }, [asignaturas]);

  const agregarMaterial = async (nuevoMaterial) => {
    if (nuevoMaterial.categoria === 'apunte') {
      const { data } = await apiCliente.post('/apuntes/guardar', {
        titulo: nuevoMaterial.titulo,
        contenido: nuevoMaterial.contenido,
        fecha: nuevoMaterial.fecha,
        asignaturaId: nuevoMaterial.asignaturaId,
      });
      setMateriales((prev) => [{
        ...data.apunte,
        categoria: 'apunte',
        asignaturaNombre: nuevoMaterial.asignaturaNombre,
      }, ...prev]);
    } else {
      const formData = new FormData();
      formData.append('nombre', nuevoMaterial.nombre);
      formData.append(
        'tipoDocumento',
        nuevoMaterial.tipoDocumento === 'PowerPoint'
          ? 'Presentación'
          : nuevoMaterial.tipoDocumento,
      );
      formData.append('asignaturaId', String(nuevoMaterial.asignaturaId));
      formData.append('archivo', {
        uri: nuevoMaterial.archivo.uri,
        name: nuevoMaterial.archivo.name,
        type: nuevoMaterial.archivo.mimeType || 'application/octet-stream',
      });
      const { data } = await apiClienteArchivos.post('/archivos/guardar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMateriales((prev) => [{
        ...data.archivo,
        categoria: 'archivo',
        fecha: data.archivo.fechaSubida,
        asignaturaNombre: nuevoMaterial.asignaturaNombre,
        tipoDocumento: nuevoMaterial.tipoDocumento,
        tamanoMB: nuevoMaterial.tamanoMB,
      }, ...prev]);
    }

    setCategoriaActiva(nuevoMaterial.categoria);
    setFiltroTipo('todos');
    setFiltroAsignatura('todas');
    setBusqueda('');
  };

  const materialesFiltrados = materiales.filter((item) => {
    const textoPrincipal =
      item.categoria === 'apunte'
        ? `${item.titulo} ${item.contenido}`
        : `${item.nombre} ${item.nombreArchivo} ${item.tipoDocumento}`;

    const coincideBusqueda = textoPrincipal
      .toLowerCase()
      .includes(busqueda.toLowerCase());

    const coincideCategoria = item.categoria === categoriaActiva;
    const coincideAsignatura =
      filtroAsignatura === 'todas' || String(item.asignaturaId) === filtroAsignatura;

    const coincideTipo =
      categoriaActiva !== 'archivo' ||
      filtroTipo === 'todos' ||
      (item.categoria === 'archivo' && item.tipoDocumento === filtroTipo);

    return (
      coincideCategoria &&
      coincideBusqueda &&
      coincideAsignatura &&
      coincideTipo
    );
  });

  const manejarConsulta = (item) => {
    setMaterialConsulta(item);
    setModalVisible(true);
  };

  const manejarDescarga = async (item) => {
    if (item.categoria !== 'archivo' || !item.id || !item.nombreArchivo) {
      Alert.alert('Archivo no disponible', 'Este material no tiene un archivo asociado.');
      return;
    }

    try {
      const url = `${API_URL}/archivos/descargar?id=${item.id}`;
      const autorizacion = apiCliente.defaults.headers.common.Authorization;
      if (Platform.OS === 'web') {
        const { data: blob } = await apiClienteArchivos.get(url, { responseType: 'blob' });
        const enlace = document.createElement('a');
        enlace.href = URL.createObjectURL(blob);
        enlace.download = item.nombreArchivo;
        enlace.click();
        URL.revokeObjectURL(enlace.href);
      } else {
        const destino = `${FileSystem.cacheDirectory}${item.nombreArchivo}`;
        const descargado = await FileSystem.downloadAsync(url, destino, {
          headers: autorizacion ? { Authorization: autorizacion } : {},
        });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(descargado.uri);
        } else {
          Alert.alert('Descarga completada', descargado.uri);
        }
      }
    } catch (error) {
      Alert.alert('No se pudo descargar', error.response?.data?.mensaje || error.message);
    }
  };

  const manejarEliminacion = (id) => {
    Alert.alert('Eliminar material', '¿Deseas eliminar este elemento?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          const item = materiales.find((material) => material.id === id);
          if (!item) return;
          try {
            if (item.categoria === 'apunte') {
              await apiCliente.delete(`/apuntes/eliminar?id=${id}`);
            } else {
              await apiCliente.delete(`/archivos/eliminar?id=${id}`);
            }
            setMateriales((prev) => prev.filter((material) => material.id !== id));
          } catch (error) {
            Alert.alert('No se pudo eliminar', error.response?.data?.error || error.message);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.contenedor}>
      <View style={styles.contenido}>
        <View style={styles.encabezado}>
          <View style={styles.tituloContenedor}>
            <Text style={styles.titulo}>Mis materiales</Text>
            <Text style={styles.subtitulo}>Apuntes y documentos académicos</Text>
          </View>
          {errorApi ? <Text style={styles.errorApi}>{errorApi}</Text> : null}
          {cargando ? <Text style={styles.estadoApi}>Cargando materiales...</Text> : null}
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.botonAgregar}
            onPress={() => {
              setMaterialConsulta(null);
              setModalVisible(true);
            }}
          >
            <Text style={styles.textoBotonAgregar}>+ Agregar material</Text>
          </TouchableOpacity>
        </View>

        <PestanasMaterial
          categoriaActiva={categoriaActiva}
          alCambiarCategoria={(categoria) => {
            setCategoriaActiva(categoria);
            setFiltroTipo('todos');
          }}
        />

        <TextInput
          accessibilityLabel="Buscar materiales"
          style={styles.buscador}
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar en mis materiales..."
          returnKeyType="search"
        />

        {categoriaActiva === 'archivo' ? (
          <View style={styles.seccionFiltro}>
            <Text style={styles.etiquetaFiltro}>Tipo de documento</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {['todos', 'PDF', 'Word', 'PowerPoint'].map((tipo) => (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityState={{ selected: filtroTipo === tipo }}
                  key={tipo}
                  style={[
                    styles.chipFiltro,
                    filtroTipo === tipo && styles.chipActivo,
                  ]}
                  onPress={() => setFiltroTipo(tipo)}
                >
                  <Text
                    style={[
                      styles.textoChip,
                      filtroTipo === tipo && styles.textoChipActivo,
                    ]}
                  >
                    {tipo === 'todos' ? 'Todos' : tipo}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View style={styles.seccionFiltro}>
          <Text style={styles.etiquetaFiltro}>Asignatura</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ selected: filtroAsignatura === 'todas' }}
              style={[
                styles.chipFiltro,
                filtroAsignatura === 'todas' && styles.chipActivo,
              ]}
              onPress={() => setFiltroAsignatura('todas')}
            >
              <Text
                style={[
                  styles.textoChip,
                  filtroAsignatura === 'todas' && styles.textoChipActivo,
                ]}
              >
                Todas
              </Text>
            </TouchableOpacity>
            {asignaturasEstudio.map((asig) => (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={{ selected: filtroAsignatura === asig.id }}
                key={asig.id}
                style={[
                  styles.chipFiltro,
                  filtroAsignatura === asig.id && styles.chipActivo,
                ]}
                onPress={() => setFiltroAsignatura(asig.id)}
              >
                <Text
                  style={[
                    styles.textoChip,
                    filtroAsignatura === asig.id && styles.textoChipActivo,
                  ]}
                >
                  {asig.nombre}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <ScrollView
          style={styles.lista}
          contentContainerStyle={styles.contenidoLista}
          showsVerticalScrollIndicator={false}
        >
          {materialesFiltrados.length > 0 ? (
            materialesFiltrados.map((item) => (
              <TarjetaMaterial
                key={item.id}
                item={item}
                alConsultar={manejarConsulta}
                alDescargar={manejarDescarga}
                alEliminar={manejarEliminacion}
              />
            ))
          ) : (
            <Text style={styles.vacio}>
              No se encontraron materiales con los filtros seleccionados.
            </Text>
          )}
        </ScrollView>
      </View>
      <NavegacionInferior />
      <ModalMaterial
        visible={modalVisible}
        alCerrar={() => {
          setModalVisible(false);
          setMaterialConsulta(null);
        }}
        alGuardar={agregarMaterial}
        materialConsulta={materialConsulta}
        asignaturas={asignaturasEstudio}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: colores.fondo,
  },
  contenido: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  encabezado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  errorApi: { color: '#B54747', marginBottom: 8 },
  estadoApi: { color: colores.textoSecundario, marginBottom: 8 },
  tituloContenedor: {
    flex: 1,
    marginRight: 8,
  },
  titulo: {
    fontSize: 22,
    fontWeight: '800',
    color: colores.texto,
  },
  subtitulo: {
    fontSize: 13,
    color: colores.textoSecundario,
    marginTop: 3,
  },
  botonAgregar: {
    alignItems: 'center',
    backgroundColor: colores.azul,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  textoBotonAgregar: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 11,
  },
  buscador: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    marginBottom: 12,
    fontSize: 14,
  },
  seccionFiltro: {
    marginBottom: 12,
  },
  etiquetaFiltro: {
    color: colores.texto,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 7,
  },
  chipFiltro: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colores.borde,
  },
  chipActivo: {
    backgroundColor: colores.azul,
    borderColor: colores.azul,
  },
  textoChip: {
    fontSize: 12,
    color: colores.textoSecundario,
  },
  textoChipActivo: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  vacio: {
    textAlign: 'center',
    color: colores.textoSecundario,
    marginTop: 24,
    fontSize: 14,
  },
  lista: {
    flex: 1,
  },
  contenidoLista: {
    paddingBottom: 12,
  },
});