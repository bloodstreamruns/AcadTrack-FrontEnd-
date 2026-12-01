import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BarraInicio from '../componenetes/BarraInicio';
import {
  ASIGNATURAS_ESTUDIO,
  MATERIALES_INICIALES,
} from '../componenetes/materialestudio/datosMaterialEstudio';
import PestanasMaterial from '../componenetes/materialestudio/PestanasMaterial';
import TarjetaMaterial from '../componenetes/materialestudio/TarjetaMaterial';
import ModalMaterial from '../componenetes/materialestudio/ModalMaterial';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import colores from '../componenetes/plantillas/colores';

export default function MaterialEstudio() {
  const [materiales, setMateriales] = useState(MATERIALES_INICIALES);
  const [busqueda, setBusqueda] = useState('');
  const [filtroAsignatura, setFiltroAsignatura] = useState('todas');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [categoriaActiva, setCategoriaActiva] = useState('apunte');
  const [modalVisible, setModalVisible] = useState(false);
  const [materialConsulta, setMaterialConsulta] = useState(null);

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
      filtroAsignatura === 'todas' || item.asignaturaId === filtroAsignatura;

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

  const agregarMaterial = (nuevoMaterial) => {
    setMateriales((prev) => [nuevoMaterial, ...prev]);
    setCategoriaActiva(nuevoMaterial.categoria);
    setFiltroTipo('todos');
    setFiltroAsignatura('todas');
    setBusqueda('');
  };

  const manejarConsulta = (item) => {
    setMaterialConsulta(item);
    setModalVisible(true);
  };

  const manejarDescarga = (item) => {
    if (item.categoria !== 'archivo' || !item.nombreArchivo) {
      Alert.alert('Archivo no disponible', 'Este material no tiene un archivo asociado.');
      return;
    }

    Alert.alert(
      'Descarga no disponible',
      'El registro no tiene un enlace al archivo para iniciar la descarga.',
    );
  };

  const manejarEliminacion = (id) => {
    Alert.alert('Eliminar material', '¿Deseas eliminar este elemento?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () =>
          setMateriales((prev) => prev.filter((item) => item.id !== id)),
      },
    ]);
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.contenedor}>
      <BarraInicio />
      <View style={styles.contenido}>
        <View style={styles.encabezado}>
          <View style={styles.tituloContenedor}>
            <Text style={styles.titulo}>Mis materiales</Text>
            <Text style={styles.subtitulo}>Apuntes y documentos académicos</Text>
          </View>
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
            {ASIGNATURAS_ESTUDIO.map((asig) => (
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