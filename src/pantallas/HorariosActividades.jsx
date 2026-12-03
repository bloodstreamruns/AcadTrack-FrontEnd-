import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiCliente } from '../configuracion/api';
import { useAdministracionAcademica } from '../componenetes/administracionAcademica/AdministracionAcademicaContext';
import {
  BotonAccion,
  CampoFormulario,
  ModalFormulario,
  SelectorChips,
} from '../componenetes/plantillas/ComponentesAcademicos';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import colores from '../componenetes/plantillas/colores';

const pestañas = ['Horarios', 'Tareas', 'Evaluaciones'];

export default function HorariosActividades() {
  const { asignaturas, periodos } = useAdministracionAcademica();
  const [pestañaActiva, setPestañaActiva] = useState('Horarios');
  const [clases, setClases] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [errorApi, setErrorApi] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [diasForm, setDiasForm] = useState('');
  const [horasForm, setHorasForm] = useState('');
  const [aulasForm, setAulasForm] = useState('');
  const [asignaturaForm, setAsignaturaForm] = useState('');
  const [descripcionTarea, setDescripcionTarea] = useState('');
  const [fechaTarea, setFechaTarea] = useState('');
  const [prioridadTarea, setPrioridadTarea] = useState('');
  const [tituloEvaluacion, setTituloEvaluacion] = useState('');
  const [tipoEvaluacion, setTipoEvaluacion] = useState('');
  const [fechaEvaluacion, setFechaEvaluacion] = useState('');
  const [descripcionEvaluacion, setDescripcionEvaluacion] = useState('');
  const [horaEvaluacion, setHoraEvaluacion] = useState('');
  const [lugarEvaluacion, setLugarEvaluacion] = useState('');
  const [valorEvaluacion, setValorEvaluacion] = useState('');
  const [estadoTarea, setEstadoTarea] = useState('');
  const [estadoEvaluacion, setEstadoEvaluacion] = useState('');
  const [asignaturaEvaluacion, setAsignaturaEvaluacion] = useState('');
  const [periodoEvaluacion, setPeriodoEvaluacion] = useState('');

  async function guardarNuevoRegistro() {
    if (guardando) return;
    let mensajeValidacion = '';
    if (pestañaActiva === 'Horarios') {
      if (!diasForm.trim() || !horasForm.trim() || !aulasForm.trim() || !asignaturaForm) {
        mensajeValidacion = 'Completa los días, horario, aula y asignatura.';
      }
    } else if (pestañaActiva === 'Tareas') {
      if (
        !descripcionTarea.trim() ||
        descripcionTarea.trim().length > 255 ||
        Number.isNaN(Date.parse(fechaTarea)) ||
        !['Alta', 'Media', 'Baja'].includes(prioridadTarea)
      ) {
        mensajeValidacion = descripcionTarea.trim().length > 255
          ? 'La descripción no puede superar 255 caracteres.'
          : 'Completa la descripción, fecha y prioridad de la tarea. El estado puede dejarse en Pendiente.';
      }
    } else if (
      !tituloEvaluacion.trim()
      || !fechaISOValida(fechaEvaluacion)
      || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(horaEvaluacion)
      || !tipoEvaluacion
      || !['Pendiente', 'Realizada', 'Cancelada'].includes(estadoEvaluacion)
      || !asignaturaEvaluacion
      || !periodoEvaluacion
    ) {
      mensajeValidacion = 'Completa el título, fecha, asignatura y periodo de la evaluación.';
    } else if (
      valorEvaluacion.trim() === '' ||
      !Number.isFinite(Number(valorEvaluacion)) ||
      Number(valorEvaluacion) < 0
    ) {
      mensajeValidacion = 'El valor de la evaluación debe ser un número no negativo.';
    }

    if (mensajeValidacion) {
      Alert.alert('Revisa el formulario', mensajeValidacion);
      return;
    }

    setGuardando(true);
    try {
      if (pestañaActiva === 'Horarios') {
        const asignatura = asignaturas.find((item) => String(item.id) === asignaturaForm);
        const { data } = await apiCliente.post('/horarios/horario', {
          dias: diasForm.trim(),
          horas: horasForm.trim(),
          aulas: aulasForm.trim(),
          asignatura: asignatura?.codigo || asignaturaForm,
        });
        const [hora = '', fin = ''] = String(data.horas).split(/[-–]/).map((parte) => parte.trim());
        setClases((actuales) => [...actuales, {
          ...data,
          hora,
          fin,
          codigo: data.asignatura,
          nombre: asignatura?.nombre || data.asignatura,
          lugar: `${data.aulas} · ${data.dias}`,
          tono: colores.azul,
        }]);
        setDiasForm('');
        setHorasForm('');
        setAulasForm('');
        setAsignaturaForm('');
      } else if (pestañaActiva === 'Tareas') {
        const { data } = await apiCliente.post('/tareas/tareas', {
          fechaEntrega: new Date(fechaTarea).toISOString(),
          prioridad: prioridadTarea,
          descripcion: descripcionTarea.trim(),
          estado: estadoTarea || 'Pendiente',
        });
        setTareas((actuales) => [...actuales, {
          ...data,
          tipo: 'TAREA',
          titulo: data.descripcion,
          asignatura: '',
          fecha: formatearFecha(data.fechaEntrega),
          prioridad: `Prioridad ${data.prioridad}`,
          icono: '✓',
          tono: colores.azulClaro,
          color: colores.azul,
        }]);
        setDescripcionTarea('');
        setFechaTarea('');
        setPrioridadTarea('');
        setEstadoTarea('');
      } else {
        const horaApi = horaEvaluacion;
        const { data } = await apiCliente.post('/evaluaciones', {
          titulo: tituloEvaluacion.trim(),
          descripcion: descripcionEvaluacion.trim(),
          tipo: tipoEvaluacion,
          fecha: new Date(`${fechaEvaluacion}T${horaEvaluacion}:00`).toISOString(),
          hora: horaApi,
          lugar: lugarEvaluacion.trim(),
          valor: valorEvaluacion.trim() ? Number(valorEvaluacion) : 0,
          estado: estadoEvaluacion,
          asignaturaId: Number(asignaturaEvaluacion),
          periodoId: Number(periodoEvaluacion),
        });
        setEvaluaciones((actuales) => [...actuales, {
          ...data,
          tipo: data.tipo.toLocaleUpperCase(),
          asignatura: data.asignatura?.nombre || '',
          fecha: formatearFecha(data.fecha, data.hora),
        }]);
        setTituloEvaluacion('');
        setDescripcionEvaluacion('');
        setFechaEvaluacion('');
        setHoraEvaluacion('');
        setLugarEvaluacion('');
        setValorEvaluacion('');
        setTipoEvaluacion('');
        setEstadoEvaluacion('');
        setAsignaturaEvaluacion('');
        setPeriodoEvaluacion('');
      }
      setModalVisible(false);
      setErrorApi('');
    } catch (error) {
      const mensaje = error.response?.data?.mensaje
        || error.response?.data?.error
        || error.response?.data?.errores?.map((item) => item.msg).join('\n')
        || error.message;
      setErrorApi(mensaje);
      Alert.alert('No se pudo guardar', mensaje);
    } finally {
      setGuardando(false);
    }
  }

  useEffect(() => {
    Promise.all([
      apiCliente.get('/horarios/horarios'),
      apiCliente.get('/tareas/tareas'),
      apiCliente.get('/evaluaciones'),
    ])
      .then(([horariosRespuesta, tareasRespuesta, evaluacionesRespuesta]) => {
        setClases(horariosRespuesta.data.map((horario, index) => {
          const [hora = '', fin = ''] = String(horario.horas).split(/[-–]/).map((parte) => parte.trim());
          return {
            ...horario,
            hora,
            fin,
            codigo: horario.asignatura,
            nombre: horario.asignatura,
            lugar: `${horario.aulas} · ${horario.dias}`,
            tono: [colores.azul, colores.verde, colores.naranja][index % 3],
          };
        }));
        setTareas(tareasRespuesta.data.map((tarea) => ({
          ...tarea,
          tipo: 'TAREA',
          titulo: tarea.descripcion,
          asignatura: '',
          fecha: formatearFecha(tarea.fechaEntrega),
          prioridad: `Prioridad ${tarea.prioridad}`,
          icono: '✓',
          tono: colores.azulClaro,
          color: colores.azul,
        })));
        setEvaluaciones(evaluacionesRespuesta.data.map((evaluacion) => ({
          ...evaluacion,
          tipo: evaluacion.tipo.toLocaleUpperCase(),
          titulo: evaluacion.titulo,
          asignatura: evaluacion.asignatura?.nombre || '',
          fecha: formatearFecha(evaluacion.fecha, evaluacion.hora),
        })));
        setErrorApi('');
      })
      .catch((error) => setErrorApi(
        error.response?.data?.mensaje || error.response?.data?.error || error.message,
      ))
      .finally(() => setCargando(false));
  }, []);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.contenedor}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <View style={styles.encabezado}>
          <Text style={styles.marca}>HOMEROOM</Text>
          <Text style={styles.titulo}>Mi organización académica</Text>
          <Text style={styles.subtitulo}>Consulta tus horarios, tareas y evaluaciones.</Text>
        </View>

        <View style={styles.aviso}>
          <Text style={styles.iconoAviso}>i</Text>
          <Text style={styles.textoAviso}>
            {cargando ? 'Cargando datos desde la API...' : errorApi || 'Datos sincronizados desde la API.'}
          </Text>
        </View>

        <View style={styles.pestañas}>
          {pestañas.map((pestaña) => {
            const activa = pestaña === pestañaActiva;
            return (
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: activa }}
                key={pestaña}
                onPress={() => setPestañaActiva(pestaña)}
                style={[styles.pestaña, activa && styles.pestañaActiva]}
              >
                <Text style={[styles.textoPestaña, activa && styles.textoPestañaActivo]}>{pestaña}</Text>
              </Pressable>
            );
          })}
        </View>

        {pestañaActiva === 'Horarios' ? (
          <>
            <View style={styles.encabezadoLista}>
              <View>
                <Text style={styles.tituloSeccion}>Horarios registrados</Text>
                <Text style={styles.detalleSemana}>{clases.length} horarios sincronizados</Text>
              </View>
            </View>

            <View style={styles.encabezadoLista}>
              <View>
                <Text style={styles.tituloSeccion}>Mis clases</Text>
                <Text style={styles.detalleSemana}>Horarios guardados en la API.</Text>
              </View>
              <Pressable accessibilityRole="button" onPress={() => setModalVisible(true)} style={styles.botonAgregar}>
                <Text style={styles.mas}>+</Text>
                <Text style={styles.textoAgregar}>Agregar</Text>
              </Pressable>
            </View>
            <View style={styles.listaClases}>
              {clases.map((clase, indice) => (
                <View key={clase.id} style={styles.filaClase}>
                  <View style={styles.tiempoClase}>
                    <Text style={styles.horaClase}>{clase.hora}</Text>
                    <Text style={styles.finClase}>{clase.fin}</Text>
                  </View>
                  <View style={styles.lineaTiempo}>
                    <View style={[styles.puntoClase, { backgroundColor: clase.tono }]} />
                    {indice < clases.length - 1 ? <View style={styles.conectorClase} /> : null}
                  </View>
                  <View style={[styles.tarjetaClase, { borderLeftColor: clase.tono }]}>
                    <Text style={styles.codigoClase}>{clase.codigo}</Text>
                    <Text style={styles.nombreClase}>{clase.nombre}</Text>
                    <Text style={styles.lugarClase}>{clase.lugar}</Text>
                  </View>
                </View>
              ))}
              {!cargando && clases.length === 0 ? (
                <Text style={styles.detalleSemana}>No hay horarios registrados.</Text>
              ) : null}
            </View>
          </>
        ) : null}

        {pestañaActiva === 'Tareas' ? (
          <>
            <View style={styles.encabezadoLista}>
              <View>
                <Text style={styles.tituloSeccion}>Tareas pendientes</Text>
                <Text style={styles.detalleSemana}>{tareas.length} tareas registradas</Text>
              </View>
              <Pressable accessibilityRole="button" onPress={() => setModalVisible(true)} style={styles.botonAgregar}>
                <Text style={styles.mas}>+</Text>
                <Text style={styles.textoAgregar}>Agregar</Text>
              </Pressable>
            </View>
            <View style={styles.filtros}>
              <View style={styles.filtroActivo}><Text style={styles.textoFiltroActivo}>Todas</Text></View>
              <View style={styles.filtro}><Text style={styles.textoFiltro}>Pendientes</Text></View>
              <View style={styles.filtro}><Text style={styles.textoFiltro}>Completadas</Text></View>
            </View>
            {tareas.map((tarea) => <TarjetaActividad key={tarea.id} actividad={tarea} />)}
            {!cargando && tareas.length === 0 ? <Text style={styles.detalleSemana}>No hay tareas registradas.</Text> : null}
          </>
        ) : null}

        {pestañaActiva === 'Evaluaciones' ? (
          <>
            <View style={styles.encabezadoLista}>
              <View>
                <Text style={styles.tituloSeccion}>Próximas evaluaciones</Text>
                <Text style={styles.detalleSemana}>{evaluaciones.length} evaluaciones registradas</Text>
              </View>
              <Pressable accessibilityRole="button" onPress={() => setModalVisible(true)} style={styles.botonAgregar}>
                <Text style={styles.mas}>+</Text>
                <Text style={styles.textoAgregar}>Agregar</Text>
              </Pressable>
            </View>
            {evaluaciones.map((evaluacion) => (
              <View key={evaluacion.id} style={styles.tarjetaEvaluacion}>
                <View style={styles.iconoEvaluacion}>
                  <Text style={styles.simboloEvaluacion}>◷</Text>
                </View>
                <View style={styles.contenidoEvaluacion}>
                  <Text style={styles.tipoActividad}>{evaluacion.tipo}</Text>
                  <Text style={styles.tituloActividad}>{evaluacion.titulo}</Text>
                  <Text style={styles.asignaturaActividad}>{evaluacion.asignatura}</Text>
                  <View style={styles.divisorActividad} />
                  <Text style={styles.fechaActividad}>{evaluacion.fecha}</Text>
                  <Text style={styles.lugarEvaluacion}>{evaluacion.lugar}</Text>
                </View>
              </View>
            ))}
            {!cargando && evaluaciones.length === 0 ? <Text style={styles.detalleSemana}>No hay evaluaciones registradas.</Text> : null}
          </>
        ) : null}

        <View style={styles.nota}>
          <Text style={styles.textoNota}>{errorApi ? `No se pudo sincronizar: ${errorApi}` : 'Los horarios y actividades se consultan desde la API.'}</Text>
        </View>
      </ScrollView>
      <NavegacionInferior />
      <ModalFormulario
        onClose={() => setModalVisible(false)}
        titulo={`Agregar ${pestañaActiva === 'Horarios' ? 'horario' : pestañaActiva === 'Tareas' ? 'tarea' : 'evaluación'}`}
        visible={modalVisible}
      >
        {pestañaActiva === 'Horarios' ? (
          <>
            <CampoFormulario etiqueta="Días (por ejemplo: Lunes, Miércoles)" valor={diasForm} onChangeText={setDiasForm} placeholder="Lunes, Miércoles" />
            <CampoFormulario etiqueta="Horario (por ejemplo: 08:00-09:30)" valor={horasForm} onChangeText={setHorasForm} placeholder="08:00-09:30" />
            <CampoFormulario etiqueta="Aula" valor={aulasForm} onChangeText={setAulasForm} placeholder="Aula 204" />
            <SelectorChips
              etiqueta="Asignatura"
              valor={asignaturaForm}
              onChange={setAsignaturaForm}
              opciones={asignaturas.map((asignatura) => ({
                etiqueta: `${asignatura.codigo} · ${asignatura.nombre}`,
                valor: String(asignatura.id),
              }))}
            />
          </>
        ) : null}
        {pestañaActiva === 'Tareas' ? (
          <>
            <CampoFormulario etiqueta="Descripción" valor={descripcionTarea} onChangeText={setDescripcionTarea} placeholder="Descripción de la tarea" multiline />
            <CampoFormulario etiqueta="Fecha de entrega (ISO 8601)" valor={fechaTarea} onChangeText={setFechaTarea} placeholder="AAAA-MM-DDTHH:MM:SSZ" />
            <SelectorChips etiqueta="Prioridad" valor={prioridadTarea} onChange={setPrioridadTarea} opciones={['Alta', 'Media', 'Baja'].map((valor) => ({ etiqueta: valor, valor }))} />
            <SelectorChips etiqueta="Estado" valor={estadoTarea} onChange={setEstadoTarea} opciones={['Pendiente', 'En progreso', 'Completada'].map((valor) => ({ etiqueta: valor, valor }))} />
          </>
        ) : null}
        {pestañaActiva === 'Evaluaciones' ? (
          <>
            <CampoFormulario etiqueta="Título" valor={tituloEvaluacion} onChangeText={setTituloEvaluacion} placeholder="Primer examen parcial" />
            <SelectorChips etiqueta="Tipo" valor={tipoEvaluacion} onChange={setTipoEvaluacion} opciones={['Examen', 'Prueba', 'Tarea', 'Exposicion', 'Proyecto', 'Practica', 'Otro'].map((valor) => ({ etiqueta: valor, valor }))} />
            <CampoFormulario etiqueta="Fecha (AAAA-MM-DD)" valor={fechaEvaluacion} onChangeText={setFechaEvaluacion} placeholder="AAAA-MM-DD" />
            <CampoFormulario etiqueta="Hora (HH:MM)" valor={horaEvaluacion} onChangeText={setHoraEvaluacion} placeholder="HH:MM" />
            <CampoFormulario etiqueta="Descripción" valor={descripcionEvaluacion} onChangeText={setDescripcionEvaluacion} placeholder="Temas o detalles de la evaluación" multiline />
            <CampoFormulario etiqueta="Lugar" valor={lugarEvaluacion} onChangeText={setLugarEvaluacion} placeholder="Aula o ubicación" />
            <CampoFormulario etiqueta="Valor (puntos)" valor={valorEvaluacion} onChangeText={setValorEvaluacion} keyboardType="decimal-pad" placeholder="Ingresa el valor" />
            <SelectorChips etiqueta="Estado" valor={estadoEvaluacion} onChange={setEstadoEvaluacion} opciones={['Pendiente', 'Realizada', 'Cancelada'].map((valor) => ({ etiqueta: valor, valor }))} />
            <SelectorChips etiqueta="Asignatura" valor={asignaturaEvaluacion} onChange={setAsignaturaEvaluacion} opciones={asignaturas.map((asignatura) => ({ etiqueta: asignatura.nombre, valor: String(asignatura.id) }))} />
            <SelectorChips etiqueta="Periodo" valor={periodoEvaluacion} onChange={setPeriodoEvaluacion} opciones={periodos.map((periodo) => ({ etiqueta: `${periodo.periodoquecursa} ${periodo['año']}`, valor: String(periodo.id) }))} />
          </>
        ) : null}
        <BotonAccion
          deshabilitado={guardando}
          onPress={guardarNuevoRegistro}
          texto={guardando ? 'Guardando...' : 'Guardar en la API'}
        />
      </ModalFormulario>
    </SafeAreaView>
  );
}

function TarjetaActividad({ actividad }) {
  return (
    <View style={styles.tarjetaActividad}>
      <View style={[styles.iconoActividad, { backgroundColor: actividad.tono }]}>
        <Text style={[styles.simboloActividad, { color: actividad.color }]}>{actividad.icono}</Text>
      </View>
      <View style={styles.contenidoActividad}>
        <Text style={styles.tipoActividad}>{actividad.tipo}</Text>
        <Text style={styles.tituloActividad}>{actividad.titulo}</Text>
        <Text style={styles.asignaturaActividad}>{actividad.asignatura}</Text>
        <View style={styles.divisorActividad} />
        <View style={styles.pieActividad}>
          <Text style={styles.fechaActividad}>{actividad.fecha}</Text>
          <Text style={[styles.prioridad, { color: actividad.color }]}>{actividad.prioridad}</Text>
        </View>
      </View>
    </View>
  );
}

function formatearFecha(fecha, hora) {
  if (!fecha) return 'Sin fecha';
  const valor = new Date(fecha);
  if (Number.isNaN(valor.getTime())) return String(fecha);
  const opciones = { day: 'numeric', month: 'short', year: 'numeric' };
  const fechaLocal = valor.toLocaleDateString('es', opciones);
  return hora ? `${fechaLocal} · ${hora}` : fechaLocal;
}

function fechaISOValida(valor) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00.000Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
}

const styles = StyleSheet.create({
  contenedor: { backgroundColor: colores.fondo, flex: 1 },
  contenido: { paddingBottom: 22, paddingHorizontal: 20, paddingTop: 12 },
  encabezado: { marginBottom: 17 },
  marca: { color: colores.azul, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 8 },
  titulo: { color: colores.texto, fontSize: 23, fontWeight: '800', letterSpacing: -0.5 },
  subtitulo: { color: colores.textoSecundario, fontSize: 13, lineHeight: 19, marginTop: 5 },
  aviso: { alignItems: 'center', backgroundColor: '#FFF7E8', borderColor: '#F4E2BD', borderRadius: 13, borderWidth: 1, flexDirection: 'row', marginBottom: 16, padding: 11 },
  iconoAviso: { backgroundColor: colores.blanco, borderRadius: 10, color: '#A86416', fontSize: 13, fontWeight: '800', height: 21, lineHeight: 21, marginRight: 9, textAlign: 'center', width: 21 },
  textoAviso: { color: '#805723', flex: 1, fontSize: 10, lineHeight: 15 },
  pestañas: { backgroundColor: '#E8EEF6', borderRadius: 14, flexDirection: 'row', marginBottom: 20, padding: 4 },
  pestaña: { alignItems: 'center', borderRadius: 11, flex: 1, justifyContent: 'center', minHeight: 40, paddingHorizontal: 3 },
  pestañaActiva: { backgroundColor: colores.blanco, elevation: 2, shadowColor: colores.azulOscuro, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3 },
  textoPestaña: { color: colores.textoSecundario, fontSize: 11, fontWeight: '600' },
  textoPestañaActivo: { color: colores.azulOscuro, fontWeight: '700' },
  tituloSeccion: { color: colores.texto, fontSize: 16, fontWeight: '800' },
  detalleSemana: { color: colores.textoSecundario, fontSize: 10, marginTop: 4 },
  encabezadoLista: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12, marginTop: 2 },
  botonAgregar: { alignItems: 'center', backgroundColor: colores.azul, borderRadius: 12, flexDirection: 'row', minHeight: 38, paddingHorizontal: 10 },
  mas: { color: colores.blanco, fontSize: 19, marginRight: 4 },
  textoAgregar: { color: colores.blanco, fontSize: 10, fontWeight: '700' },
  listaClases: { marginBottom: 15 },
  filaClase: { flexDirection: 'row', minHeight: 93 },
  tiempoClase: { paddingTop: 8, width: 48 },
  horaClase: { color: colores.texto, fontSize: 10, fontWeight: '800' },
  finClase: { color: colores.textoSecundario, fontSize: 9, marginTop: 4 },
  lineaTiempo: { alignItems: 'center', marginRight: 10, width: 12 },
  puntoClase: { borderColor: colores.fondo, borderRadius: 6, borderWidth: 2, height: 12, marginTop: 9, width: 12, zIndex: 1 },
  conectorClase: { backgroundColor: colores.borde, bottom: -1, position: 'absolute', top: 20, width: 2 },
  tarjetaClase: { backgroundColor: colores.blanco, borderColor: colores.borde, borderLeftWidth: 3, borderRadius: 13, borderWidth: 1, flex: 1, marginBottom: 9, paddingHorizontal: 11, paddingVertical: 9 },
  codigoClase: { color: colores.azul, fontSize: 9, fontWeight: '800', letterSpacing: 0.4 },
  nombreClase: { color: colores.texto, fontSize: 12, fontWeight: '800', marginTop: 3 },
  lugarClase: { color: colores.textoSecundario, fontSize: 9, marginTop: 4 },
  filtros: { flexDirection: 'row', gap: 7, marginBottom: 13 },
  filtro: { backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 16, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 8 },
  filtroActivo: { backgroundColor: colores.azulClaro, borderColor: colores.azul, borderRadius: 16, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 8 },
  textoFiltro: { color: colores.textoSecundario, fontSize: 10, fontWeight: '600' },
  textoFiltroActivo: { color: colores.azulOscuro, fontSize: 10, fontWeight: '700' },
  tarjetaActividad: { backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 16, borderWidth: 1, flexDirection: 'row', marginBottom: 10, padding: 12 },
  iconoActividad: { alignItems: 'center', borderRadius: 13, height: 41, justifyContent: 'center', marginRight: 10, width: 41 },
  simboloActividad: { fontSize: 18, fontWeight: '800' },
  contenidoActividad: { flex: 1 },
  tipoActividad: { color: colores.azul, fontSize: 8, fontWeight: '800', letterSpacing: 0.8 },
  tituloActividad: { color: colores.texto, fontSize: 12, fontWeight: '800', marginTop: 3 },
  asignaturaActividad: { color: colores.textoSecundario, fontSize: 9, marginTop: 4 },
  divisorActividad: { backgroundColor: colores.borde, height: 1, marginVertical: 8 },
  pieActividad: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  fechaActividad: { color: colores.texto, fontSize: 9, fontWeight: '600' },
  prioridad: { fontSize: 8, fontWeight: '700' },
  tarjetaEvaluacion: { alignItems: 'flex-start', backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 16, borderWidth: 1, flexDirection: 'row', marginBottom: 10, padding: 13 },
  iconoEvaluacion: { alignItems: 'center', backgroundColor: colores.azulClaro, borderRadius: 13, height: 39, justifyContent: 'center', marginRight: 10, width: 39 },
  simboloEvaluacion: { color: colores.azul, fontSize: 19 },
  contenidoEvaluacion: { flex: 1 },
  lugarEvaluacion: { color: colores.textoSecundario, fontSize: 9, marginTop: 4 },
  nota: { backgroundColor: colores.azulClaro, borderRadius: 12, marginTop: 3, padding: 11 },
  textoNota: { color: colores.azulOscuro, fontSize: 10, lineHeight: 15 },
});
