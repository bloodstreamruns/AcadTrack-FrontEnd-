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
import {
  ASIGNATURAS_ESTUDIO,
  MATERIALES_INICIALES,
} from '../compononetes/materialEstudio/datosMaterialEstudio';
import PestanasMaterial from '../compononetes/materialEstudio/PestanasMaterial';
import TarjetaMaterial from '../compononetes/materialEstudio/TarjetaMaterial';
import ModalMaterial from '../compononetes/materialEstudio/ModalMaterial';

export default function MaterialEstudio() {
  const [materiales, setMateriales] = useState(MATERIALES_INICIALES);
  const [busqueda, setBusqueda] = useState('');
  const [filtroAsignatura, setFiltroAsignatura] = useState('todas');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [modalVisible, setModalVisible] = useState(false);
  const [materialConsulta, setMaterialConsulta] = useState(null);

  const materialesFiltrados = materiales.filter((item) => {
    const textoPrincipal =
      item.categoria === 'apunte'
        ? `${item.titulo} ${item.contenido}`
        : `${item.nombre} ${item.nombreArchivo}`;

    const coincideBusqueda = textoPrincipal
      .toLowerCase()
      .includes(busqueda.toLowerCase());

    const coincideAsignatura =
      filtroAsignatura === 'todas' || item.asignaturaId === filtroAsignatura;

    const coincideTipo =
      filtroTipo === 'todos' ||
      (filtroTipo === 'apunte' && item.categoria === 'apunte') ||
      (item.categoria === 'archivo' && item.tipoDocumento === filtroTipo);

    return coincideBusqueda && coincideAsignatura && coincideTipo;
  });

  const agregarMaterial = (nuevoMaterial) => {
    setMateriales((prev) => [nuevoMaterial, ...prev]);
  };

  const manejarConsulta = (item) => {
    setMaterialConsulta(item);
    setModalVisible(true);
  };

  const manejarDescarga = (item) => {
    const nombreDescarga =
      item.categoria === 'apunte' ? `${item.titulo}.txt` : item.nombreArchivo;
    Alert.alert('Descarga iniciada', `Descargando "${nombreDescarga}"...`);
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
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <View>
          <Text style={styles.titulo}>Material de Estudio</Text>
          <Text style={styles.subtitulo}>Apuntes y documentos académicos</Text>
        </View>
        <TouchableOpacity
          style={styles.botonAgregar}
          onPress={() => {
            setMaterialConsulta(null);
            setModalVisible(true);
          }}
        >
          <Text style={styles.textoBotonAgregar}>+ Agregar</Text>
        </TouchableOpacity>
      </View>

      {/* Buscador */}
      <TextInput
        style={styles.buscador}
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar por título, contenido o archivo..."
      />

      {/* Filtro por tipo */}
      <PestanasMaterial
        filtroTipo={filtroTipo}
        alCambiarFiltroTipo={setFiltroTipo}
      />

      {/* Filtro por asignatura */}
      <View style={{ marginBottom: 12 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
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
              Todas las asignaturas
            </Text>
          </TouchableOpacity>

          {ASIGNATURAS_ESTUDIO.map((asig) => (
            <TouchableOpacity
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

      {/* Listado de materiales */}
      <ScrollView showsVerticalScrollIndicator={false}>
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
          <Text style={styles.vacio}>No se encontraron materiales de estudio.</Text>
        )}
      </ScrollView>

      <ModalMaterial
        visible={modalVisible}
        alCerrar={() => {
          setModalVisible(false);
          setMaterialConsulta(null);
        }}
        alGuardar={agregarMaterial}
        materialConsulta={materialConsulta}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 16,
  },
  encabezado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titulo: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  subtitulo: {
    fontSize: 13,
    color: '#6B7280',
  },
  botonAgregar: {
    backgroundColor: '#10B981',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  textoBotonAgregar: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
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
  chipFiltro: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  chipActivo: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  textoChip: {
    fontSize: 12,
    color: '#374151',
  },
  textoChipActivo: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  vacio: {
    textAlign: 'center',
    color: '#6B7280',
    marginTop: 30,
    fontSize: 14,
  },
});