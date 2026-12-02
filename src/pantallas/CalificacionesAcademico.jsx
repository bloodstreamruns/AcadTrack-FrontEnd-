import { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import GraficasRendimiento from '../componenetes/CalificacionesAcademica/GraficasRendimiento';
import PestanasCalificaciones from '../componenetes/CalificacionesAcademica/PestanasCalificaciones';
import TarjetaCalificacion from '../componenetes/CalificacionesAcademica/TarjetaCalificacion';
import TarjetaPromedioAcademico from '../componenetes/CalificacionesAcademica/TarjetaPromedioAcademico';
import ModalCalificacion from '../componenetes/CalificacionesAcademica/ModalCalificacion';
import { useAdministracionAcademica } from '../componenetes/administracionAcademica/AdministracionAcademicaContext';
import { apiCliente } from '../configuracion/api';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import colores from '../componenetes/plantillas/colores';

export default function CalificacionesAcademico() {
  const { asignaturas, periodos } = useAdministracionAcademica();
  const [calificacionesApi, setCalificacionesApi] = useState([]);
  const [errorApi, setErrorApi] = useState('');
  const [cargando, setCargando] = useState(true);
  const [pestanaActiva, setPestanaActiva] = useState('calificaciones');
  const [filtroAsignatura, setFiltroAsignatura] = useState('todas');
  const [filtroPeriodo, setFiltroPeriodo] = useState('todos');
  const [modalVisible, setModalVisible] = useState(false);

  async function guardarCalificacion(datos) {
    try {
      const { data } = await apiCliente.post('/calificaciones', datos);
      setCalificacionesApi((actuales) => [{
        ...data,
        nombreEvaluacion: data.nombre,
        tipoEvaluacion: data.tipo,
        asignaturaId: String(data.asignaturaId),
        asignaturaNombre: data.asignatura?.nombre || '',
        periodoId: String(data.periodoId),
        periodoNombre: data.periodo
          ? `${data.periodo.periodoquecursa} ${data.periodo['año']}`
          : '',
        notaObtenida: Number(data.nota),
        notaMaxima: Number(data.notaMaxima),
        observaciones: data.observacion,
      }, ...actuales]);
    } catch (error) {
      throw new Error(error.response?.data?.mensaje || error.response?.data?.error || error.message);
    }
  }

  useEffect(() => {
    apiCliente.get('/calificaciones')
      .then(({ data }) => {
        setCalificacionesApi(data.map((item) => ({
          ...item,
          nombreEvaluacion: item.nombre,
          tipoEvaluacion: item.tipo,
          asignaturaId: String(item.asignaturaId),
          asignaturaNombre: item.asignatura?.nombre || '',
          periodoId: String(item.periodoId),
          periodoNombre: item.periodo
            ? `${item.periodo.periodoquecursa} ${item.periodo['año']}`
            : '',
          notaObtenida: Number(item.nota),
          notaMaxima: Number(item.notaMaxima),
          observaciones: item.observacion,
        })));
      })
      .catch((error) => setErrorApi(error.response?.data?.mensaje || error.message))
      .finally(() => setCargando(false));
  }, []);

  const calificacionesFiltradas = useMemo(
    () =>
      calificacionesApi.filter((item) => {
        const coincideAsignatura =
          filtroAsignatura === 'todas' || String(item.asignaturaId) === filtroAsignatura;
        const coincidePeriodo =
          filtroPeriodo === 'todos' || String(item.periodoId) === filtroPeriodo;
        return coincideAsignatura && coincidePeriodo;
      }).slice().sort((a, b) => b.fecha.localeCompare(a.fecha)),
    [calificacionesApi, filtroAsignatura, filtroPeriodo],
  );

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.contenedor}>
      <ScrollView
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.encabezado}>
          <Text style={styles.titulo}>Mi rendimiento</Text>
          <Text style={styles.subtitulo}>
            Consulta tus calificaciones e historial académico.
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setModalVisible(true)}
            style={styles.botonRegistrar}
          >
            <Text style={styles.textoBotonRegistrar}>+ Registrar calificación</Text>
          </TouchableOpacity>
        </View>
        {errorApi ? <Text style={styles.errorApi}>{errorApi}</Text> : null}
        {cargando ? <Text style={styles.errorApi}>Cargando calificaciones...</Text> : null}

        <TarjetaPromedioAcademico calificaciones={calificacionesApi} />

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
            {asignaturas.map((asignatura) => (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={{
                  selected: filtroAsignatura === String(asignatura.id),
                }}
                key={asignatura.id}
                style={[
                  styles.filtroChip,
                  filtroAsignatura === String(asignatura.id) && styles.filtroActivo,
                ]}
                onPress={() => setFiltroAsignatura(String(asignatura.id))}
              >
                <Text
                  style={[
                    styles.textoFiltro,
                    filtroAsignatura === String(asignatura.id) && styles.textoFiltroActivo,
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
            {periodos.map((periodo) => (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={{ selected: filtroPeriodo === String(periodo.id) }}
                key={periodo.id}
                style={[
                  styles.filtroChip,
                  filtroPeriodo === String(periodo.id) && styles.filtroActivo,
                ]}
                onPress={() => setFiltroPeriodo(periodo.id)}
              >
                <Text
                  style={[
                    styles.textoFiltro,
                    filtroPeriodo === String(periodo.id) && styles.textoFiltroActivo,
                  ]}
                >
                  {periodo.periodoquecursa} {periodo['año']}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {pestanaActiva === 'historial' ? (
          <View style={styles.historial}>
            <GraficasRendimiento
              calificaciones={calificacionesFiltradas}
              asignaturas={asignaturas}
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
      <ModalCalificacion
        visible={modalVisible}
        alCerrar={() => setModalVisible(false)}
        alGuardar={guardarCalificacion}
        asignaturas={asignaturas}
        periodos={periodos}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    backgroundColor: colores.fondo,
    flex: 1,
  },
  errorApi: { color: '#B54747', marginBottom: 10 },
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
  botonRegistrar: {
    alignSelf: 'flex-start',
    backgroundColor: colores.azul,
    borderRadius: 10,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  textoBotonRegistrar: { color: colores.blanco, fontSize: 12, fontWeight: '700' },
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
