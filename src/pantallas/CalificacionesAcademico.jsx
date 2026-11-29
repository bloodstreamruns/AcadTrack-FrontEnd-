import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import {
  ASIGNATURAS_DISPONIBLES,
  PERIODOS_DISPONIBLES,
  CALIFICACIONES_INICIALES,
} from '../compononetes/calificacionesAcademico/datosCalificacionesAcademico';
import PestanasCalificaciones from '../compononetes/calificacionesAcademico/PestanasCalificaciones';
import TarjetaCalificacion from '../compononetes/calificacionesAcademico/TarjetaCalificacion';
import GraficasRendimiento from '../compononetes/calificacionesAcademico/GraficasRendimiento';
import ModalCalificacion from '../compononetes/calificacionesAcademico/ModalCalificacion';

export default function CalificacionesAcademico() {
  const [calificaciones, setCalificaciones] = useState(CALIFICACIONES_INICIALES);
  const [pestanaActiva, setPestanaActiva] = useState('historial');
  const [filtroAsignatura, setFiltroAsignatura] = useState('todas');
  const [filtroPeriodo, setFiltroPeriodo] = useState('todos');
  const [modalVisible, setModalVisible] = useState(false);
  const [calificacionEditar, setCalificacionEditar] = useState(null);

  const calificacionesFiltradas = calificaciones.filter((item) => {
    const coincideAsig =
      filtroAsignatura === 'todas' || item.asignaturaId === filtroAsignatura;
    const coincidePeriodo =
      filtroPeriodo === 'todos' || item.periodoId === filtroPeriodo;
    return coincideAsig && coincidePeriodo;
  });

  const guardarCalificacion = (registro) => {
    setCalificaciones((prev) => {
      const existe = prev.some((c) => c.id === registro.id);
      if (existe) {
        return prev.map((c) => (c.id === registro.id ? registro : c));
      }
      return [registro, ...prev];
    });
    setCalificacionEditar(null);
  };

  const eliminarCalificacion = (id) => {
    Alert.alert('Eliminar', '¿Deseas eliminar esta calificación?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () =>
          setCalificaciones((prev) => prev.filter((item) => item.id !== id)),
      },
    ]);
  };

  return (
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <View>
          <Text style={styles.titulo}>Calificaciones e Historial</Text>
          <Text style={styles.subtitulo}>Consulta notas y rendimiento académico</Text>
        </View>
        <TouchableOpacity
          style={styles.botonAgregar}
          onPress={() => {
            setCalificacionEditar(null);
            setModalVisible(true);
          }}
        >
          <Text style={styles.textoBotonAgregar}>+ Nueva</Text>
        </TouchableOpacity>
      </View>

      <PestanasCalificaciones
        pestanaActiva={pestanaActiva}
        alCambiarPestana={setPestanaActiva}
      />

      {/* Filtros por asignatura y periodo */}
      <View style={styles.seccionFiltros}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={[
              styles.filtroChip,
              filtroAsignatura === 'todas' && styles.filtroActivo,
            ]}
            onPress={() => setFiltroAsignatura('todas')}
          >
            <Text
              style={[
                styles.textoFiltro,
                filtroAsignatura === 'todas' && styles.textoFiltroActivo,
              ]}
            >
              Todas las asignaturas
            </Text>
          </TouchableOpacity>
          {ASIGNATURAS_DISPONIBLES.map((asig) => (
            <TouchableOpacity
              key={asig.id}
              style={[
                styles.filtroChip,
                filtroAsignatura === asig.id && styles.filtroActivo,
              ]}
              onPress={() => setFiltroAsignatura(asig.id)}
            >
              <Text
                style={[
                  styles.textoFiltro,
                  filtroAsignatura === asig.id && styles.textoFiltroActivo,
                ]}
              >
                {asig.nombre}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginTop: 8 }}
        >
          <TouchableOpacity
            style={[
              styles.filtroChip,
              filtroPeriodo === 'todos' && styles.filtroActivo,
            ]}
            onPress={() => setFiltroPeriodo('todos')}
          >
            <Text
              style={[
                styles.textoFiltro,
                filtroPeriodo === 'todos' && styles.textoFiltroActivo,
              ]}
            >
              Todos los periodos
            </Text>
          </TouchableOpacity>
          {PERIODOS_DISPONIBLES.map((per) => (
            <TouchableOpacity
              key={per.id}
              style={[
                styles.filtroChip,
                filtroPeriodo === per.id && styles.filtroActivo,
              ]}
              onPress={() => setFiltroPeriodo(per.id)}
            >
              <Text
                style={[
                  styles.textoFiltro,
                  filtroPeriodo === per.id && styles.textoFiltroActivo,
                ]}
              >
                {per.nombre}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {pestanaActiva === 'historial' ? (
          calificacionesFiltradas.length > 0 ? (
            calificacionesFiltradas.map((item) => (
              <TarjetaCalificacion
                key={item.id}
                item={item}
                alEditar={(reg) => {
                  setCalificacionEditar(reg);
                  setModalVisible(true);
                }}
                alEliminar={eliminarCalificacion}
              />
            ))
          ) : (
            <Text style={styles.mensajeVacio}>
              No hay calificaciones para los filtros seleccionados.
            </Text>
          )
        ) : (
          <GraficasRendimiento
            calificaciones={calificacionesFiltradas}
            asignaturas={ASIGNATURAS_DISPONIBLES}
          />
        )}
      </ScrollView>

      <ModalCalificacion
        visible={modalVisible}
        alCerrar={() => setModalVisible(false)}
        alGuardar={guardarCalificacion}
        calificacionEditar={calificacionEditar}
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
    marginBottom: 14,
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
  seccionFiltros: {
    marginBottom: 14,
  },
  filtroChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  filtroActivo: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  textoFiltro: {
    fontSize: 12,
    color: '#374151',
  },
  textoFiltroActivo: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  mensajeVacio: {
    textAlign: 'center',
    color: '#6B7280',
    marginTop: 30,
    fontSize: 14,
  },
});