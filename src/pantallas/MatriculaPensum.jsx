import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  asignaturasDemostracion,
  calificacionesDemostracion,
  matriculasDemostracion,
  periodosDemostracion,
} from '../datos/datosDemostracion';
import {
  BannerDemostracion,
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
  const [periodoId, setPeriodoId] = useState(periodosDemostracion[0].id);
  const [filtroAsignatura, setFiltroAsignatura] = useState('todas');
  const [matriculas, setMatriculas] = useState(matriculasDemostracion);
  const [modalVisible, setModalVisible] = useState(false);
  const [asignaturaNueva, setAsignaturaNueva] = useState('');
  const [estadoNuevo, setEstadoNuevo] = useState('pendiente');

  const periodoActivo = periodosDemostracion.find((periodo) => periodo.id === periodoId);
  const matriculasPeriodo = matriculas.filter(
    (matricula) => String(matricula.periodo) === String(periodoId),
  );
  const asignaturasPeriodo = matriculasPeriodo
    .map((matricula) => {
      const asignatura = asignaturasDemostracion.find(
        (item) => String(item.id) === String(matricula.asignatura_id),
      );
      const calificaciones = calificacionesDemostracion.filter(
        (item) => String(item.asignaturaId) === String(matricula.asignatura_id),
      );
      return { ...matricula, asignatura, calificaciones };
    })
    .filter((matricula) => matricula.asignatura);

  const asignaturasVisibles = asignaturasPeriodo.filter(
    (matricula) =>
      filtroAsignatura === 'todas' ||
      String(matricula.asignatura_id) === String(filtroAsignatura),
  );
  const disponibles = asignaturasDemostracion.filter(
    (asignatura) =>
      !matriculas.some(
        (matricula) =>
          String(matricula.periodo) === String(periodoId) &&
          String(matricula.asignatura_id) === String(asignatura.id),
      ),
  );

  const aprobadas = matriculas.filter((matricula) => matricula.estado === 'aprobada').length;
  const avance = Math.round((aprobadas / asignaturasDemostracion.length) * 100);
  const conteos = Object.fromEntries(
    estadosMatricula.map(({ valor }) => [
      valor,
      matriculasPeriodo.filter((matricula) => matricula.estado === valor).length,
    ]),
  );

  function agregarAsignatura() {
    if (!asignaturaNueva) {
      Alert.alert('Selecciona una asignatura', 'Elige una materia disponible antes de continuar.');
      return;
    }

    if (
      matriculas.some(
        (matricula) =>
          String(matricula.periodo) === String(periodoId) &&
          String(matricula.asignatura_id) === String(asignaturaNueva),
      )
    ) {
      Alert.alert('Asignatura duplicada', 'La materia ya está en la matrícula de este periodo.');
      return;
    }

    setMatriculas((actuales) => [
      ...actuales,
      {
        id: Date.now(),
        estudiante_id: 1,
        asignatura_id: Number(asignaturaNueva),
        periodo: periodoId,
        estado: estadoNuevo,
      },
    ]);
    setFiltroAsignatura('todas');
    setModalVisible(false);
    setAsignaturaNueva('');
    Alert.alert('Matrícula actualizada', 'El cambio se guardó localmente en modo demostración.');
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.contenedor}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <View style={styles.encabezado}>
          <Text style={styles.marca}>HOMEROOM</Text>
          <Text style={styles.titulo}>Matrícula y pensum</Text>
          <Text style={styles.subtitulo}>Consulta tus materias y el avance de tu carrera.</Text>
        </View>

        <BannerDemostracion />

        <SelectorChips
          etiqueta="Periodo académico"
          onChange={setPeriodoId}
          opciones={periodosDemostracion.map((periodo) => ({
            etiqueta: `${periodo.periodoquecursa} ${periodo['año']}`,
            valor: periodo.id,
          }))}
          valor={periodoId}
        />
        <Text style={styles.avisoContrato}>
          Antes de enviar matrícula, confirma si `periodo` es texto o entero y si el estado aceptado es `encurso` o `en curso`.
        </Text>

        <View style={styles.tarjetaAvance}>
          <View style={styles.filaProgreso}>
            <View style={styles.textoProgreso}>
              <Text style={styles.etiquetaAvance}>AVANCE DE LA CARRERA</Text>
              <Text style={styles.valorAvance}>{avance}%</Text>
            </View>
            <View style={styles.pastillaAvance}>
              <Text style={styles.textoPastilla}>{aprobadas} / {asignaturasDemostracion.length} aprobadas</Text>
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
            accessibilityRole="button"
            onPress={() => setModalVisible(true)}
            style={styles.botonMas}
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
                      .map((calificacion) => `${calificacion.nombre}: ${calificacion.valor}${calificacion.valorMaximo ? `/${calificacion.valorMaximo}` : ''}`)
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
            <Text style={styles.detalleVacio}>Agrega asignaturas o selecciona otro periodo.</Text>
          </View>
        )}

        <View style={styles.filaSeccion}>
          <View style={styles.encabezadoSeccion}>
            <Text style={styles.tituloSeccion}>Pensum universitario</Text>
            <Text style={styles.cantidad}>{asignaturasDemostracion.length} materias</Text>
          </View>
        </View>
        <View style={styles.notaPensum}>
          <Text style={styles.textoNotaPensum}>
            Vista de materias disponibles para la carrera. La API descrita no expone prerequisitos ni orden por periodo.
          </Text>
        </View>
        <View style={styles.flujograma}>
          {asignaturasDemostracion.map((asignatura, indice) => {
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
                  {indice < asignaturasDemostracion.length - 1 ? <View style={styles.conector} /> : null}
                </View>
                <View style={styles.nodoContenido}>
                  <Text style={styles.codigo}>{asignatura.codigo}</Text>
                  <Text style={styles.nombreMateria}>{asignatura.nombre}</Text>
                </View>
                <EtiquetaEstado estado={estado === 'encurso' ? 'En curso' : estado} />
              </View>
            );
          })}
        </View>
        <Text style={styles.notaPeriodo}>
          Periodo seleccionado: {periodoActivo?.periodoquecursa} {periodoActivo?.['año']}. Los valores son de muestra.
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
          etiqueta="Estado de matrícula"
          onChange={setEstadoNuevo}
          opciones={[
            { etiqueta: 'Pendiente', valor: 'pendiente' },
            { etiqueta: 'En curso', valor: 'encurso' },
            { etiqueta: 'Aprobada', valor: 'aprobada' },
            { etiqueta: 'Reprobada', valor: 'reprobada' },
          ]}
          valor={estadoNuevo}
        />
        <BotonAccion deshabilitado={disponibles.length === 0} onPress={agregarAsignatura} texto="Guardar en demostración" />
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
  avisoContrato: { color: colores.textoSecundario, fontSize: 10, lineHeight: 15, marginBottom: 13, marginTop: -8 },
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
