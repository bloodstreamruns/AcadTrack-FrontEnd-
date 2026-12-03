import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAdministracionAcademica } from '../componenetes/administracionAcademica/AdministracionAcademicaContext';
import { useAutenticacion } from '../componenetes/inicio-de-sesion/AutenticacionContext';
import { apiCliente } from '../configuracion/api';
import {
  BotonAccion,
  EtiquetaEstado,
  ModalFormulario,
  SelectorChips,
} from '../componenetes/plantillas/ComponentesAcademicos';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import colores from '../componenetes/plantillas/colores';

const estadosMatricula = [
  { valor: 'pendiente', etiqueta: 'Pendientes' },
  { valor: 'encurso', etiqueta: 'En curso' },
  { valor: 'aprobada', etiqueta: 'Aprobadas' },
  { valor: 'reprobada', etiqueta: 'Reprobadas' },
];

export default function MatriculaPensum() {
  const navigation = useNavigation();
  const { usuarioActual } = useAutenticacion();
  const {
    asignaturas,
    matriculas,
    periodos,
    agregarAsignaturaAlPeriodo,
  } = useAdministracionAcademica();
  const [periodoId, setPeriodoId] = useState('');
  const [filtroAsignatura, setFiltroAsignatura] = useState('todas');
  const [modalVisible, setModalVisible] = useState(false);
  const [asignaturaNueva, setAsignaturaNueva] = useState('');
  const [estadoNuevo, setEstadoNuevo] = useState('');
  const [calificaciones, setCalificaciones] = useState([]);
  const [errorApi, setErrorApi] = useState('');
  const [guardando, setGuardando] = useState(false);
  const estadosDisponibles = usuarioActual?.rol === 'administrador'
    ? estadosMatricula
    : estadosMatricula.filter(({ valor }) => ['pendiente', 'encurso'].includes(valor));

  useEffect(() => {
    if (!periodos.some((periodo) => String(periodo.id) === String(periodoId))) {
      setPeriodoId(periodos[0] ? String(periodos[0].id) : '');
    }
  }, [periodoId, periodos]);

  useEffect(() => {
    if (!periodoId) {
      setCalificaciones([]);
      return;
    }
    apiCliente.get('/calificaciones', { params: { periodoId } })
      .then(({ data }) => setCalificaciones(data))
      .catch((error) => setErrorApi(error.response?.data?.mensaje || error.message));
  }, [periodoId]);

  const periodoActivo = periodos.find(
    (periodo) => String(periodo.id) === String(periodoId),
  );
  const matriculasPeriodo = matriculas.filter(
    (matricula) => String(matricula.periodo) === String(periodoId),
  );
  const asignaturasPeriodo = matriculasPeriodo
    .map((matricula) => {
      const asignatura = asignaturas.find(
        (item) => String(item.id) === String(matricula.asignatura_id),
      );
      const calificacionesMateria = calificaciones.filter(
        (item) => String(item.asignaturaId) === String(matricula.asignatura_id),
      );
      return { ...matricula, asignatura, calificaciones: calificacionesMateria };
    })
    .filter((matricula) => matricula.asignatura);

  const asignaturasVisibles = asignaturasPeriodo.filter(
    (matricula) =>
      filtroAsignatura === 'todas' ||
      String(matricula.asignatura_id) === String(filtroAsignatura),
  );
  const disponibles = asignaturas.filter(
    (asignatura) =>
      asignatura.estado !== false &&
      !matriculas.some(
        (matricula) =>
          String(matricula.periodo) === String(periodoId) &&
          String(matricula.asignatura_id) === String(asignatura.id),
      ),
  );

  const aprobadas = new Set(
    matriculas
      .filter((matricula) => matricula.estado === 'aprobada')
      .map((matricula) => String(matricula.asignatura_id)),
  ).size;
  const avance = asignaturas.length
    ? Math.min(100, Math.round((aprobadas / asignaturas.length) * 100))
    : 0;
  const conteos = Object.fromEntries(
    estadosMatricula.map(({ valor }) => [
      valor,
      matriculasPeriodo.filter((matricula) => matricula.estado === valor).length,
    ]),
  );

  async function agregarAsignatura() {
    if (!periodoId || !asignaturaNueva || !estadoNuevo) {
      Alert.alert('Completa la matrícula', 'Selecciona la asignatura y su estado antes de continuar.');
      return;
    }

    setGuardando(true);
    const error = await agregarAsignaturaAlPeriodo(periodoId, asignaturaNueva, estadoNuevo);
    setGuardando(false);
    if (error) {
      Alert.alert('No se pudo agregar', error);
      return;
    }

    setFiltroAsignatura('todas');
    setModalVisible(false);
    setAsignaturaNueva('');
    setEstadoNuevo('');
    Alert.alert('Matrícula actualizada', 'La asignatura se agregó a este periodo.');
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.contenedor}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        {errorApi ? <Text style={styles.detalleVacio}>{errorApi}</Text> : null}
        <View style={styles.encabezado}>
          <Text style={styles.marca}>HOMEROOM</Text>
          <Text style={styles.titulo}>Matrícula y pensum</Text>
          <Text style={styles.subtitulo}>Consulta tus materias y el avance de tu carrera.</Text>
        </View>

        {periodos.length > 0 ? (
          <SelectorChips
            etiqueta="Periodo académico"
            onChange={setPeriodoId}
            opciones={periodos.map((periodo) => ({
              etiqueta: `${periodo.periodoquecursa} ${periodo['año']}`,
              valor: String(periodo.id),
            }))}
            valor={periodoId}
          />
        ) : (
          <View style={styles.vacio}>
            <Text style={styles.tituloVacio}>Todavía no hay periodos académicos</Text>
            <Text style={styles.detalleVacio}>
              Registra tu carrera, asignaturas y periodos en Administración académica.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('AdministracionAcademica')}
              style={styles.botonMas}
            >
              <Text style={styles.textoMas}>Configurar carrera y periodos</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.tarjetaAvance}>
          <View style={styles.filaProgreso}>
            <View style={styles.textoProgreso}>
              <Text style={styles.etiquetaAvance}>AVANCE DE LA CARRERA</Text>
              <Text style={styles.valorAvance}>{avance}%</Text>
            </View>
            <View style={styles.pastillaAvance}>
              <Text style={styles.textoPastilla}>{aprobadas} / {asignaturas.length} aprobadas</Text>
            </View>
          </View>
          <View style={styles.fondoBarra}>
            <View style={[styles.barraProgreso, { width: `${avance}%` }]} />
          </View>
          <Text style={styles.notaAvance}>Progreso calculado con las materias aprobadas del pensum.</Text>
        </View>

        <View style={styles.cuadriculaConteos}>
          {estadosMatricula.map(({ valor, etiqueta }) => (
            <View key={valor} style={styles.tarjetaConteo}>
              <Text style={styles.numeroConteo}>{conteos[valor]}</Text>
              <Text style={styles.etiquetaConteo}>{etiqueta}</Text>
            </View>
          ))}
        </View>

        <View style={styles.filaSeccion}>
          <View style={styles.encabezadoSeccion}>
            <Text style={styles.tituloSeccion}>Materias matriculadas</Text>
            <Text style={styles.cantidad}>{asignaturasPeriodo.length} materias</Text>
          </View>
          <Pressable
            accessibilityState={{ disabled: !periodoActivo }}
            accessibilityRole="button"
            disabled={!periodoActivo}
            onPress={() => setModalVisible(true)}
            style={[styles.botonMas, !periodoActivo && styles.botonDeshabilitado]}
          >
            <Text style={styles.textoMas}>+ Agregar</Text>
          </Pressable>
        </View>

        <SelectorChips
          etiqueta="Filtrar por asignatura"
          onChange={setFiltroAsignatura}
          opciones={[
            { etiqueta: 'Todas', valor: 'todas' },
            ...asignaturasPeriodo.map(({ asignatura }) => ({
              etiqueta: asignatura.codigo,
              valor: String(asignatura.id),
            })),
          ]}
          valor={filtroAsignatura}
        />

        {asignaturasVisibles.length > 0 ? (
          asignaturasVisibles.map((matricula) => (
            <View key={matricula.id} style={styles.tarjetaMateria}>
              <View style={styles.filaMateria}>
                <View style={styles.textoMateria}>
                  <Text style={styles.codigo}>{matricula.asignatura.codigo}</Text>
                  <Text style={styles.nombreMateria}>{matricula.asignatura.nombre}</Text>
                </View>
                <EtiquetaEstado estado={matricula.estado === 'encurso' ? 'En curso' : matricula.estado} />
              </View>
              <View style={styles.detalleMateria}>
                <Text style={styles.detalle}>{matricula.asignatura.unidadesValorativas} UV</Text>
                {matricula.calificaciones.length ? (
                  <Text style={styles.detalle} numberOfLines={1}>
                    {matricula.calificaciones
                      .map((calificacion) => `${calificacion.nombre}: ${calificacion.nota}${calificacion.notaMaxima ? `/${calificacion.notaMaxima}` : ''}`)
                      .join(' · ')}
                  </Text>
                ) : (
                  <Text style={styles.detalle}>Sin calificaciones registradas</Text>
                )}
              </View>
            </View>
          ))
        ) : (
          <View style={styles.vacio}>
            <Text style={styles.tituloVacio}>No hay materias en este periodo</Text>
            <Text style={styles.detalleVacio}>
              Agrega asignaturas a este periodo desde Administración académica o con el botón Agregar.
            </Text>
          </View>
        )}

        <View style={styles.filaSeccion}>
          <View style={styles.encabezadoSeccion}>
            <Text style={styles.tituloSeccion}>Pensum universitario</Text>
            <Text style={styles.cantidad}>{asignaturas.length} materias</Text>
          </View>
        </View>
        <View style={styles.notaPensum}>
          <Text style={styles.textoNotaPensum}>
            Asignaturas registradas para {periodos.length > 0 ? 'tu carrera' : 'tu cuenta'}.
          </Text>
        </View>
        <View style={styles.flujograma}>
          {asignaturas.map((asignatura, indice) => {
            const estado = matriculas.find(
              (matricula) => String(matricula.asignatura_id) === String(asignatura.id),
            )?.estado || 'pendiente';
            return (
              <View key={asignatura.id} style={styles.nodoFila}>
                <View style={styles.eje}>
                  <View style={[styles.nodo, estado === 'aprobada' && styles.nodoAprobado]}>
                    <Text style={[styles.numeroNodo, estado === 'aprobada' && styles.numeroNodoAprobado]}>
                      {indice + 1}
                    </Text>
                  </View>
                  {indice < asignaturas.length - 1 ? <View style={styles.conector} /> : null}
                </View>
                <View style={styles.nodoContenido}>
                  <Text style={styles.codigo}>{asignatura.codigo}</Text>
                  <Text style={styles.nombreMateria}>{asignatura.nombre}</Text>
                </View>
                <EtiquetaEstado estado={estado === 'encurso' ? 'En curso' : estado} />
              </View>
            );
          })}
          {asignaturas.length === 0 ? (
            <Text style={styles.detalleVacio}>
              Tus asignaturas aparecerán aquí cuando las agregues en Administración académica.
            </Text>
          ) : null}
        </View>
        <Text style={styles.notaPeriodo}>
          {periodoActivo
            ? `Periodo seleccionado: ${periodoActivo.periodoquecursa} ${periodoActivo['año']}.`
            : 'Los datos aparecerán aquí después de registrar tu primer periodo.'}
        </Text>
      </ScrollView>

      <NavegacionInferior />

      <ModalFormulario
        onClose={() => setModalVisible(false)}
        titulo="Agregar asignatura"
        visible={modalVisible}
      >
        <Text style={styles.etiquetaModal}>Periodo: {periodoActivo?.periodoquecursa}</Text>
        <SelectorChips
          etiqueta="Asignatura disponible"
          onChange={setAsignaturaNueva}
          opciones={disponibles.map((asignatura) => ({
            etiqueta: `${asignatura.codigo} · ${asignatura.nombre}`,
            valor: String(asignatura.id),
          }))}
          valor={asignaturaNueva}
        />
        {disponibles.length === 0 ? (
          <Text style={styles.detalleVacio}>No quedan asignaturas disponibles para este periodo.</Text>
        ) : null}
        <SelectorChips
          etiqueta="Estado de matrícula *"
          onChange={setEstadoNuevo}
          opciones={estadosDisponibles.map(({ etiqueta, valor }) => ({ etiqueta, valor }))}
          valor={estadoNuevo}
        />
        <BotonAccion
          deshabilitado={disponibles.length === 0}
          onPress={agregarAsignatura}
          texto={guardando ? 'Guardando...' : 'Agregar al periodo'}
        />
      </ModalFormulario>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: { backgroundColor: colores.fondo, flex: 1 },
  contenido: { paddingBottom: 22, paddingHorizontal: 20, paddingTop: 12 },
  encabezado: { marginBottom: 16 },
  marca: { color: colores.azul, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 8 },
  titulo: { color: colores.texto, fontSize: 23, fontWeight: '800', letterSpacing: -0.5 },
  subtitulo: { color: colores.textoSecundario, fontSize: 13, marginTop: 5 },
  tarjetaAvance: { backgroundColor: colores.azulOscuro, borderRadius: 18, marginBottom: 12, padding: 17 },
  filaProgreso: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  textoProgreso: { flex: 1 },
  etiquetaAvance: { color: '#B9D2EF', fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  valorAvance: { color: colores.blanco, fontSize: 29, fontWeight: '800', marginTop: 3 },
  pastillaAvance: { backgroundColor: '#FFFFFF1F', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8 },
  textoPastilla: { color: colores.blanco, fontSize: 10, fontWeight: '700' },
  fondoBarra: { backgroundColor: '#FFFFFF30', borderRadius: 5, height: 8, overflow: 'hidden' },
  barraProgreso: { backgroundColor: '#77C9A3', borderRadius: 5, height: '100%' },
  notaAvance: { color: '#D5E5F8', fontSize: 10, marginTop: 8 },
  cuadriculaConteos: { flexDirection: 'row', gap: 7, marginBottom: 20 },
  tarjetaConteo: { alignItems: 'center', backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 14, borderWidth: 1, flex: 1, minHeight: 73, justifyContent: 'center', paddingHorizontal: 3, paddingVertical: 9 },
  numeroConteo: { color: colores.texto, fontSize: 18, fontWeight: '800' },
  etiquetaConteo: { color: colores.textoSecundario, fontSize: 9, marginTop: 3, textAlign: 'center' },
  filaSeccion: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, marginTop: 2 },
  encabezadoSeccion: { flex: 1 },
  tituloSeccion: { color: colores.texto, fontSize: 17, fontWeight: '800' },
  cantidad: { color: colores.textoSecundario, fontSize: 10, marginTop: 3 },
  botonMas: { backgroundColor: colores.azulClaro, borderRadius: 12, paddingHorizontal: 11, paddingVertical: 9 },
  botonDeshabilitado: { opacity: 0.45 },
  textoMas: { color: colores.azulOscuro, fontSize: 11, fontWeight: '700' },
  tarjetaMateria: { backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 16, borderWidth: 1, marginBottom: 9, padding: 13 },
  filaMateria: { alignItems: 'flex-start', flexDirection: 'row', justifyContent: 'space-between' },
  textoMateria: { flex: 1, paddingRight: 7 },
  codigo: { color: colores.azul, fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },
  nombreMateria: { color: colores.texto, fontSize: 13, fontWeight: '700', marginTop: 3 },
  detalleMateria: { borderTopColor: colores.borde, borderTopWidth: 1, flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, paddingTop: 8 },
  detalle: { color: colores.textoSecundario, fontSize: 10 },
  vacio: { alignItems: 'center', backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 16, borderWidth: 1, marginBottom: 15, padding: 20 },
  tituloVacio: { color: colores.texto, fontSize: 13, fontWeight: '700' },
  detalleVacio: { color: colores.textoSecundario, fontSize: 11, marginTop: 5, textAlign: 'center' },
  notaPensum: { backgroundColor: colores.azulClaro, borderRadius: 12, marginBottom: 10, padding: 11 },
  textoNotaPensum: { color: colores.azulOscuro, fontSize: 10, lineHeight: 15 },
  flujograma: { backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 17, borderWidth: 1, marginBottom: 12, paddingHorizontal: 13, paddingVertical: 6 },
  nodoFila: { alignItems: 'center', flexDirection: 'row', minHeight: 63 },
  eje: { alignItems: 'center', alignSelf: 'stretch', justifyContent: 'center', marginRight: 11, width: 29 },
  nodo: { alignItems: 'center', backgroundColor: colores.azulClaro, borderColor: '#C8DDF5', borderRadius: 12, borderWidth: 1, height: 25, justifyContent: 'center', width: 25, zIndex: 1 },
  nodoAprobado: { backgroundColor: '#E5F5EE', borderColor: '#C1E8D5' },
  numeroNodo: { color: colores.azul, fontSize: 10, fontWeight: '800' },
  numeroNodoAprobado: { color: '#287A56' },
  conector: { backgroundColor: colores.borde, bottom: 0, position: 'absolute', top: '50%', width: 2 },
  nodoContenido: { flex: 1, paddingVertical: 9 },
  notaPeriodo: { color: colores.textoSecundario, fontSize: 10, lineHeight: 15, marginBottom: 8 },
  etiquetaModal: { color: colores.textoSecundario, fontSize: 12, marginBottom: 13 },
});
