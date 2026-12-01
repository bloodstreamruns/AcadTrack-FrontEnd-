import { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BarraInicio from '../componenetes/BarraInicio';
import GraficasRendimiento from '../componenetes/CalificacionesAcademica/GraficasRendimiento';
import PestanasCalificaciones from '../componenetes/CalificacionesAcademica/PestanasCalificaciones';
import TarjetaCalificacion from '../componenetes/CalificacionesAcademica/TarjetaCalificacion';
import TarjetaPromedioAcademico from '../componenetes/CalificacionesAcademica/TarjetaPromedioAcademico';
import {
  ASIGNATURAS_DISPONIBLES,
  CALIFICACIONES_INICIALES,
  PERIODOS_DISPONIBLES,
} from '../componenetes/CalificacionesAcademica/datosCalificacionesAcademicas';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import colores from '../componenetes/plantillas/colores';

export default function CalificacionesAcademico() {
  const [pestanaActiva, setPestanaActiva] = useState('calificaciones');
  const [filtroAsignatura, setFiltroAsignatura] = useState('todas');
  const [filtroPeriodo, setFiltroPeriodo] = useState('todos');

  const calificacionesFiltradas = useMemo(
    () =>
      CALIFICACIONES_INICIALES.filter((item) => {
        const coincideAsignatura =
          filtroAsignatura === 'todas' || item.asignaturaId === filtroAsignatura;
        const coincidePeriodo =
          filtroPeriodo === 'todos' || item.periodoId === filtroPeriodo;
        return coincideAsignatura && coincidePeriodo;
      }).slice().sort((a, b) => b.fecha.localeCompare(a.fecha)),
    [filtroAsignatura, filtroPeriodo],
  );

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.contenedor}>
      <BarraInicio />
      <ScrollView
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.encabezado}>
          <Text style={styles.titulo}>Mi rendimiento</Text>
          <Text style={styles.subtitulo}>
            Consulta tus calificaciones e historial académico.
          </Text>
        </View>

        <TarjetaPromedioAcademico calificaciones={CALIFICACIONES_INICIALES} />

        <PestanasCalificaciones
          pestanaActiva={pestanaActiva}
          alCambiarPestana={setPestanaActiva}
        />

        <View style={styles.seccionFiltros}>
          <Text style={styles.etiquetaFiltro}>Asignatura</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ selected: filtroAsignatura === 'todas' }}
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
                Todas
              </Text>
            </TouchableOpacity>
            {ASIGNATURAS_DISPONIBLES.map((asignatura) => (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={{
                  selected: filtroAsignatura === asignatura.id,
                }}
                key={asignatura.id}
                style={[
                  styles.filtroChip,
                  filtroAsignatura === asignatura.id && styles.filtroActivo,
                ]}
                onPress={() => setFiltroAsignatura(asignatura.id)}
              >
                <Text
                  style={[
                    styles.textoFiltro,
                    filtroAsignatura === asignatura.id && styles.textoFiltroActivo,
                  ]}
                >
                  {asignatura.nombre}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={[styles.etiquetaFiltro, styles.etiquetaPeriodo]}>
            Periodo
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ selected: filtroPeriodo === 'todos' }}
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
                Todos
              </Text>
            </TouchableOpacity>
            {PERIODOS_DISPONIBLES.map((periodo) => (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={{ selected: filtroPeriodo === periodo.id }}
                key={periodo.id}
                style={[
                  styles.filtroChip,
                  filtroPeriodo === periodo.id && styles.filtroActivo,
                ]}
                onPress={() => setFiltroPeriodo(periodo.id)}
              >
                <Text
                  style={[
                    styles.textoFiltro,
                    filtroPeriodo === periodo.id && styles.textoFiltroActivo,
                  ]}
                >
                  {periodo.nombre}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {pestanaActiva === 'historial' ? (
          <View style={styles.historial}>
            <GraficasRendimiento
              calificaciones={calificacionesFiltradas}
              asignaturas={ASIGNATURAS_DISPONIBLES}
            />
            <Text style={styles.tituloSeccion}>Historial de evaluaciones</Text>
          </View>
        ) : (
          <Text style={styles.tituloSeccion}>Listado de calificaciones</Text>
        )}

        {calificacionesFiltradas.length > 0 ? (
          calificacionesFiltradas.map((item) => (
            <TarjetaCalificacion key={item.id} item={item} />
          ))
        ) : (
          <View style={styles.mensajeVacio}>
            <Text style={styles.textoVacio}>
              No hay calificaciones para los filtros seleccionados.
            </Text>
          </View>
        )}
      </ScrollView>
      <NavegacionInferior />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    backgroundColor: colores.fondo,
    flex: 1,
  },
  contenido: {
    paddingBottom: 16,
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  encabezado: {
    marginBottom: 16,
  },
  titulo: {
    color: colores.texto,
    fontSize: 23,
    fontWeight: '800',
  },
  subtitulo: {
    color: colores.textoSecundario,
    fontSize: 13,
    marginTop: 4,
  },
  seccionFiltros: {
    marginBottom: 16,
  },
  etiquetaFiltro: {
    color: colores.texto,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 7,
  },
  etiquetaPeriodo: {
    marginTop: 12,
  },
  filtroChip: {
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 7,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  filtroActivo: {
    backgroundColor: colores.azul,
    borderColor: colores.azul,
  },
  textoFiltro: {
    color: colores.textoSecundario,
    fontSize: 12,
  },
  textoFiltroActivo: {
    color: colores.blanco,
    fontWeight: '700',
  },
  historial: {
    marginBottom: 16,
  },
  tituloSeccion: {
    color: colores.texto,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
  },
  mensajeVacio: {
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 14,
    borderWidth: 1,
    padding: 22,
  },
  textoVacio: {
    color: colores.textoSecundario,
    fontSize: 13,
    textAlign: 'center',
  },
});
