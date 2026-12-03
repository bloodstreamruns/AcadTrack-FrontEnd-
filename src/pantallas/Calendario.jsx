import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAutenticacion } from '../componenetes/inicio-de-sesion/AutenticacionContext';
import { useAdministracionAcademica } from '../componenetes/administracionAcademica/AdministracionAcademicaContext';
import { apiCliente } from '../configuracion/api';
import {
  BotonAccion,
  CampoFormulario,
  EtiquetaEstado,
  esFechaHoraLocalValida,
  ModalFormulario,
  normalizarFechaHoraLocal,
  SelectorChips,
} from '../componenetes/plantillas/ComponentesAcademicos';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import colores from '../componenetes/plantillas/colores';

const tiposEvento = [
  'Aviso personal',
  'Reunión académica',
  'Tutoría',
  'Fecha importante',
];
const estadosEvento = ['Pendiente', 'Completado', 'Cancelado'];
const hoy = fechaLocal(new Date());
const nombresMes = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
const diasSemana = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export default function Calendario() {
  const { usuarioActual } = useAutenticacion();
  const { asignaturas } = useAdministracionAcademica();
  const [eventos, setEventos] = useState([]);
  const [errorApi, setErrorApi] = useState('');
  const [cargando, setCargando] = useState(true);
  const [modo, setModo] = useState('mes');
  const [fechaSeleccionada, setFechaSeleccionada] = useState(hoy);
  const [mesVisible, setMesVisible] = useState(() => new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [tipo, setTipo] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [lugar, setLugar] = useState('');
  const [asignaturaId, setAsignaturaId] = useState('');
  const [estado, setEstado] = useState('');
  const [minutosAntes, setMinutosAntes] = useState('');

  useEffect(() => {
    const estudianteId = usuarioActual?.estudiante?.id;
    if (!estudianteId) {
      setCargando(false);
      setErrorApi('Completa el perfil de estudiante para consultar el calendario.');
      return;
    }

    apiCliente.get('/eventos', { params: { estudianteId } })
      .then(({ data }) => setEventos(data))
      .catch((error) => setErrorApi(error.response?.data?.error || error.message))
      .finally(() => setCargando(false));
  }, [usuarioActual?.estudiante?.id]);

  const eventosFecha = useMemo(
    () => eventos.filter((evento) => fechaLocal(new Date(evento.fechaInicio)) === fechaSeleccionada),
    [eventos, fechaSeleccionada],
  );
  const proximosEventos = useMemo(
    () =>
      eventos
        .filter((evento) => fechaLocal(new Date(evento.fechaInicio)) >= hoy && evento.estado !== 'Cancelado')
        .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio)),
    [eventos],
  );

  const diasMes = obtenerDiasMes(mesVisible);
  const inicioSemana = obtenerInicioSemana(new Date(`${fechaSeleccionada}T12:00:00`));
  const diasVisibles = modo === 'mes'
    ? diasMes
    : Array.from({ length: 7 }, (_, indice) => {
      const fecha = new Date(inicioSemana);
      fecha.setDate(fecha.getDate() + indice);
      return fecha;
    });

  function cambiarPeriodo(direccion) {
    if (modo === 'mes') {
      const nuevoMes = new Date(mesVisible.getFullYear(), mesVisible.getMonth() + direccion, 1);
      setMesVisible(nuevoMes);
      setFechaSeleccionada(fechaLocal(nuevoMes));
      return;
    }
    const nuevaFecha = new Date(`${fechaSeleccionada}T12:00:00`);
    nuevaFecha.setDate(nuevaFecha.getDate() + direccion * 7);
    setFechaSeleccionada(fechaLocal(nuevaFecha));
  }

  function guardarEvento() {
    const estudianteId = usuarioActual?.estudiante?.id;
    if (!estudianteId) {
      Alert.alert('Estudiante requerido', 'Completa el perfil de estudiante antes de crear un evento.');
      return;
    }

    const inicio = new Date(normalizarFechaHoraLocal(fechaInicio));
    const fin = fechaFin ? new Date(normalizarFechaHoraLocal(fechaFin)) : null;
    const anticipacion = Number(minutosAntes);

    if (titulo.trim().length < 3 || titulo.trim().length > 150) {
      Alert.alert('Título inválido', 'El título debe tener entre 3 y 150 caracteres.');
      return;
    }
    if (!esFechaHoraLocalValida(fechaInicio) || Number.isNaN(inicio.getTime())) {
      Alert.alert('Fecha inválida', 'Ingresa una fecha de inicio válida en formato AAAA-MM-DD HH:MM (también se acepta T).');
      return;
    }
    if (fechaFin && (!esFechaHoraLocalValida(fechaFin) || Number.isNaN(fin?.getTime()) || fin < inicio)) {
      Alert.alert('Fecha final inválida', 'La fecha final no puede ser anterior a la fecha de inicio.');
      return;
    }
    if (!tiposEvento.includes(tipo) || !estadosEvento.includes(estado)) {
      Alert.alert('Opción inválida', 'Selecciona un tipo y estado permitidos.');
      return;
    }
    if (
      minutosAntes.trim() === '' ||
      !Number.isInteger(anticipacion) ||
      anticipacion < 0 ||
      anticipacion > 525600
    ) {
      Alert.alert('Recordatorio inválido', 'La anticipación debe ser un entero entre 0 y 525600 minutos.');
      return;
    }

    const nuevoEvento = {
      titulo: titulo.trim(),
      tipo,
      fechaInicio: inicio.toISOString(),
      fechaFin: fin ? fin.toISOString() : inicio.toISOString(),
      estudianteId: Number(estudianteId),
      descripcion: descripcion.trim(),
      lugar: lugar.trim(),
      ...(asignaturaId ? { asignaturaId: Number(asignaturaId) } : {}),
      estado,
    };
    apiCliente.post('/eventos/guardar', nuevoEvento)
      .then(async ({ data }) => {
        if (anticipacion > 0) {
          await apiCliente.post('/recordatorios/guardar', {
            eventoId: data.id,
            minutosAntes: anticipacion,
          });
        }
        setEventos((actuales) => [...actuales, {
          ...data,
          recordatorios: anticipacion > 0 ? [{ minutosAntes: anticipacion }] : [],
        }]);
        setFechaSeleccionada(fechaLocal(inicio));
        setMesVisible(new Date(inicio.getFullYear(), inicio.getMonth(), 1));
        limpiarFormulario();
        Alert.alert('Evento creado', 'El evento se guardó en la API.');
      })
      .catch((error) => {
        setErrorApi(error.response?.data?.error || error.message);
        Alert.alert('No se pudo guardar', error.response?.data?.error || error.message);
      });
  }

  function limpiarFormulario() {
    setModalVisible(false);
    setTitulo('');
    setTipo('');
    setFechaInicio('');
    setFechaFin('');
    setDescripcion('');
    setLugar('');
    setAsignaturaId('');
    setEstado('');
    setMinutosAntes('');
  }

  async function cambiarEstadoEvento(id, nuevoEstado) {
    const evento = eventos.find((item) => item.id === id);
    if (!evento) return;
    try {
      const { data } = await apiCliente.put(`/eventos/actualizar?id=${id}`, {
        titulo: evento.titulo,
        descripcion: evento.descripcion,
        tipo: evento.tipo,
        fechaInicio: evento.fechaInicio,
        ...(evento.fechaFin ? { fechaFin: evento.fechaFin } : {}),
        lugar: evento.lugar,
        estado: nuevoEstado,
        ...(evento.asignaturaId ? { asignaturaId: evento.asignaturaId } : {}),
      });
      setEventos((actuales) => actuales.map((item) => item.id === id ? data : item));
    } catch (error) {
      Alert.alert('No se pudo actualizar', error.response?.data?.error || error.message);
    }
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.contenedor}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <View style={styles.encabezado}>
          <Text style={styles.marca}>HOMEROOM</Text>
          <Text style={styles.titulo}>Calendario</Text>
          <Text style={styles.subtitulo}>Organiza tus compromisos académicos y personales.</Text>
        </View>
        {errorApi ? <Text style={styles.errorApi}>{errorApi}</Text> : null}
        {cargando ? <Text style={styles.estadoApi}>Cargando calendario...</Text> : null}

        <View style={styles.filaAcciones}>
          <SelectorChips
            onChange={setModo}
            opciones={[
              { etiqueta: 'Mes', valor: 'mes' },
              { etiqueta: 'Semana', valor: 'semana' },
            ]}
            valor={modo}
          />
          <Pressable accessibilityRole="button" onPress={() => setModalVisible(true)} style={styles.botonNuevo}>
            <Text style={styles.textoBotonNuevo}>+ Evento</Text>
          </Pressable>
        </View>

        <View style={styles.tarjetaCalendario}>
          <View style={styles.navegacionCalendario}>
            <Pressable accessibilityLabel="Periodo anterior" accessibilityRole="button" onPress={() => cambiarPeriodo(-1)} hitSlop={10}>
              <Text style={styles.flecha}>‹</Text>
            </Pressable>
            <Text style={styles.mesTitulo}>
              {modo === 'mes'
                ? `${nombresMes[mesVisible.getMonth()]} ${mesVisible.getFullYear()}`
                : `Semana del ${fechaCorta(fechaLocal(inicioSemana))}`}
            </Text>
            <Pressable accessibilityLabel="Periodo siguiente" accessibilityRole="button" onPress={() => cambiarPeriodo(1)} hitSlop={10}>
              <Text style={styles.flecha}>›</Text>
            </Pressable>
          </View>
          <View style={styles.rejilla}>
            {diasSemana.map((dia) => (
              <Text key={dia} style={styles.diaSemana}>{dia}</Text>
            ))}
            {diasVisibles.map((dia) => {
              const fecha = fechaLocal(dia);
              const seleccionado = fecha === fechaSeleccionada;
              const esHoy = fecha === hoy;
              const tieneEvento = eventos.some(
                (evento) => fechaLocal(new Date(evento.fechaInicio)) === fecha && evento.estado !== 'Cancelado',
              );
              return (
                <Pressable
                  accessibilityLabel={`${fecha}${tieneEvento ? ', tiene eventos' : ''}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: seleccionado }}
                  key={fecha}
                  onPress={() => {
                    setFechaSeleccionada(fecha);
                    setMesVisible(new Date(dia.getFullYear(), dia.getMonth(), 1));
                  }}
                  style={styles.celdaDia}
                >
                  <View
                    style={[
                      styles.numeroDia,
                      seleccionado && styles.numeroDiaSeleccionado,
                      esHoy && !seleccionado && styles.numeroDiaHoy,
                    ]}
                  >
                    <Text style={[
                      styles.textoDia,
                      seleccionado && styles.textoDiaSeleccionado,
                      modo === 'mes' && dia.getMonth() !== mesVisible.getMonth() && styles.textoDiaOtroMes,
                    ]}>
                      {dia.getDate()}
                    </Text>
                  </View>
                  {tieneEvento ? <View style={[styles.puntoEvento, seleccionado && styles.puntoEventoActivo]} /> : <View style={styles.espacioPunto} />}
                </Pressable>
              );
            })}
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setFechaSeleccionada(hoy);
              setMesVisible(new Date());
            }}
            style={styles.botonHoy}
          >
            <Text style={styles.textoHoy}>Ir a hoy</Text>
          </Pressable>
        </View>

        <View style={styles.tituloLista}>
          <View>
            <Text style={styles.tituloSeccion}>
              {fechaSeleccionada === hoy ? 'Eventos de hoy' : `Eventos · ${fechaCorta(fechaSeleccionada)}`}
            </Text>
            <Text style={styles.subtituloLista}>{eventosFecha.length} eventos</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={() => setModalVisible(true)}>
            <Text style={styles.enlace}>Agregar</Text>
          </Pressable>
        </View>
        {eventosFecha.length > 0 ? (
          eventosFecha.map((evento) => (
            <TarjetaEvento
              asignatura={asignaturas.find((item) => String(item.id) === String(evento.asignaturaId))}
              evento={evento}
              key={evento.id}
              onCambiarEstado={cambiarEstadoEvento}
            />
          ))
        ) : (
          <View style={styles.vacio}>
            <Text style={styles.iconoVacio}>◷</Text>
            <Text style={styles.tituloVacio}>Sin eventos para este día</Text>
            <Text style={styles.detalleVacio}>Puedes agregar un evento con el botón de arriba.</Text>
          </View>
        )}

        <View style={[styles.tituloLista, styles.seccionProximos]}>
          <View>
            <Text style={styles.tituloSeccion}>Próximos eventos</Text>
            <Text style={styles.subtituloLista}>Ordenados por fecha de inicio</Text>
          </View>
        </View>
        {proximosEventos.length ? (
          proximosEventos.slice(0, 5).map((evento) => (
            <Pressable
              accessibilityRole="button"
              key={`proximo-${evento.id}`}
              onPress={() => {
                const fecha = fechaLocal(new Date(evento.fechaInicio));
                setFechaSeleccionada(fecha);
                setMesVisible(new Date(`${fecha}T12:00:00`));
              }}
              style={styles.filaProximo}
            >
              <View style={styles.fechaProximo}>
                <Text style={styles.diaProximo}>{new Date(evento.fechaInicio).getDate()}</Text>
                <Text style={styles.mesProximo}>{nombresMes[new Date(evento.fechaInicio).getMonth()].slice(0, 3)}</Text>
              </View>
              <View style={styles.contenidoProximo}>
                <Text numberOfLines={1} style={styles.tituloProximo}>{evento.titulo}</Text>
                <Text style={styles.detalleProximo}>{evento.tipo} · {horaLocal(evento.fechaInicio)}</Text>
              </View>
              <Text style={styles.flechaProximo}>›</Text>
            </Pressable>
          ))
        ) : (
          <View style={styles.vacio}><Text style={styles.detalleVacio}>No hay próximos eventos.</Text></View>
        )}
      </ScrollView>

      <NavegacionInferior />

      <ModalFormulario onClose={limpiarFormulario} titulo="Nuevo evento" visible={modalVisible}>
        <CampoFormulario etiqueta="Título (3–150 caracteres)" maxLength={150} onChangeText={setTitulo} placeholder="Ej. Tutoría de cálculo" valor={titulo} />
        <SelectorChips
          etiqueta="Tipo de evento"
          onChange={setTipo}
          opciones={tiposEvento.map((valor) => ({ etiqueta: valor, valor }))}
          valor={tipo}
        />
        <CampoFormulario etiqueta="Fecha y hora de inicio (AAAA-MM-DD HH:MM)" onChangeText={setFechaInicio} placeholder="AAAA-MM-DD HH:MM" valor={fechaInicio} />
        <CampoFormulario etiqueta="Fecha y hora final (opcional)" onChangeText={setFechaFin} placeholder="AAAA-MM-DD HH:MM" valor={fechaFin} />
        <CampoFormulario etiqueta="Descripción" multiline onChangeText={setDescripcion} placeholder="Detalles del evento" valor={descripcion} />
        <CampoFormulario etiqueta="Lugar" onChangeText={setLugar} placeholder="Aula, biblioteca o enlace" valor={lugar} />
        <SelectorChips
          etiqueta="Asignatura relacionada (opcional)"
          onChange={setAsignaturaId}
          opciones={[
            { etiqueta: 'Ninguna', valor: '' },
            ...            asignaturas.map((asignatura) => ({
              etiqueta: asignatura.codigo,
              valor: String(asignatura.id),
            })),
          ]}
          valor={asignaturaId}
        />
        <SelectorChips
          etiqueta="Estado"
          onChange={setEstado}
          opciones={estadosEvento.map((valor) => ({ etiqueta: valor, valor }))}
          valor={estado}
        />
        <SelectorChips
          etiqueta="Anticipación del recordatorio"
          onChange={(valor) => setMinutosAntes(valor === 'personalizado' ? '' : valor)}
          opciones={[
            { etiqueta: 'Al iniciar', valor: '0' },
            { etiqueta: '5 min', valor: '5' },
            { etiqueta: '15 min', valor: '15' },
            { etiqueta: '30 min', valor: '30' },
            { etiqueta: '1 hora', valor: '60' },
            { etiqueta: '1 día', valor: '1440' },
            { etiqueta: 'Personalizado', valor: 'personalizado' },
          ]}
          valor={['0', '5', '15', '30', '60', '1440'].includes(minutosAntes) ? minutosAntes : 'personalizado'}
        />
        {['0', '5', '15', '30', '60', '1440'].includes(minutosAntes) ? null : (
          <CampoFormulario
            etiqueta="Minutos antes (0–525600)"
            keyboardType="numeric"
            onChangeText={setMinutosAntes}
            placeholder="Ingresa la anticipación en minutos"
            valor={minutosAntes}
          />
        )}
        <BotonAccion onPress={guardarEvento} texto="Guardar evento" />
      </ModalFormulario>
    </SafeAreaView>
  );
}

function TarjetaEvento({ evento, asignatura, onCambiarEstado }) {
  return (
    <View style={styles.tarjetaEvento}>
      <View style={styles.rayaEvento} />
      <View style={styles.cuerpoEvento}>
        <View style={styles.filaEvento}>
          <Text style={styles.horaEvento}>{horaLocal(evento.fechaInicio)}</Text>
          <EtiquetaEstado estado={evento.estado} />
        </View>
        <Text style={styles.tituloEvento}>{evento.titulo}</Text>
        <Text style={styles.detalleEvento}>
          {evento.tipo}{asignatura ? ` · ${asignatura.nombre}` : ''}
        </Text>
        {evento.lugar ? <Text style={styles.detalleEvento}>⌖ {evento.lugar}</Text> : null}
        {evento.descripcion ? <Text style={styles.descripcionEvento}>{evento.descripcion}</Text> : null}
        {evento.recordatorios?.length ? (
          <Text style={styles.recordatorio}>◷ Aviso {evento.recordatorios[0].minutosAntes} min antes</Text>
        ) : null}
        {evento.estado === 'Pendiente' ? (
          <View style={styles.accionesEvento}>
            <Pressable accessibilityRole="button" onPress={() => onCambiarEstado(evento.id, 'Completado')}>
              <Text style={styles.accionCompletar}>Marcar completado</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => onCambiarEstado(evento.id, 'Cancelado')}>
              <Text style={styles.accionCancelar}>Cancelar</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function obtenerDiasMes(fecha) {
  const primero = new Date(fecha.getFullYear(), fecha.getMonth(), 1);
  const inicio = obtenerInicioSemana(primero);
  return Array.from({ length: 42 }, (_, indice) => {
    const dia = new Date(inicio);
    dia.setDate(dia.getDate() + indice);
    return dia;
  });
}

function obtenerInicioSemana(fecha) {
  const inicio = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  const dia = (inicio.getDay() + 6) % 7;
  inicio.setDate(inicio.getDate() - dia);
  return inicio;
}

function fechaLocal(fecha) {
  const yyyy = fecha.getFullYear();
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const dd = String(fecha.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function fechaCorta(valor) {
  const [yyyy, mm, dd] = valor.split('-');
  return `${dd}/${mm}/${yyyy}`;
}

function horaLocal(valor) {
  return new Date(valor).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
}

const styles = StyleSheet.create({
  contenedor: { backgroundColor: colores.fondo, flex: 1 },
  contenido: { paddingBottom: 22, paddingHorizontal: 20, paddingTop: 12 },
  encabezado: { marginBottom: 16 },
  marca: { color: colores.azul, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 8 },
  titulo: { color: colores.texto, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  subtitulo: { color: colores.textoSecundario, fontSize: 13, marginTop: 5 },
  errorApi: { color: '#B54747', marginBottom: 8 },
  estadoApi: { color: colores.textoSecundario, marginBottom: 8 },
  filaAcciones: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  botonNuevo: { backgroundColor: colores.azul, borderRadius: 13, marginLeft: 8, paddingHorizontal: 12, paddingVertical: 11 },
  textoBotonNuevo: { color: colores.blanco, fontSize: 11, fontWeight: '700' },
  tarjetaCalendario: { backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 18, borderWidth: 1, marginBottom: 20, padding: 14 },
  navegacionCalendario: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  flecha: { color: colores.azul, fontSize: 27, paddingHorizontal: 8 },
  mesTitulo: { color: colores.texto, fontSize: 15, fontWeight: '800' },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap' },
  diaSemana: { color: colores.textoSecundario, fontSize: 10, fontWeight: '700', paddingBottom: 7, textAlign: 'center', width: '14.2857%' },
  celdaDia: { alignItems: 'center', height: 45, justifyContent: 'flex-start', paddingTop: 3, width: '14.2857%' },
  numeroDia: { alignItems: 'center', borderRadius: 14, height: 29, justifyContent: 'center', width: 29 },
  numeroDiaSeleccionado: { backgroundColor: colores.azul },
  numeroDiaHoy: { borderColor: colores.azul, borderWidth: 1 },
  textoDia: { color: colores.texto, fontSize: 11, fontWeight: '600' },
  textoDiaSeleccionado: { color: colores.blanco },
  textoDiaOtroMes: { color: '#B8C2CE' },
  puntoEvento: { backgroundColor: colores.naranja, borderRadius: 2, height: 4, marginTop: 2, width: 4 },
  puntoEventoActivo: { backgroundColor: colores.blanco },
  espacioPunto: { height: 6, marginTop: 2 },
  botonHoy: { alignSelf: 'flex-start', backgroundColor: colores.azulClaro, borderRadius: 10, marginTop: 8, paddingHorizontal: 10, paddingVertical: 7 },
  textoHoy: { color: colores.azulOscuro, fontSize: 10, fontWeight: '700' },
  tituloLista: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 11 },
  tituloSeccion: { color: colores.texto, fontSize: 17, fontWeight: '800' },
  subtituloLista: { color: colores.textoSecundario, fontSize: 10, marginTop: 3 },
  enlace: { color: colores.azul, fontSize: 12, fontWeight: '700' },
  tarjetaEvento: { backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 16, borderWidth: 1, flexDirection: 'row', marginBottom: 10, overflow: 'hidden' },
  rayaEvento: { backgroundColor: colores.azul, width: 4 },
  cuerpoEvento: { flex: 1, padding: 13 },
  filaEvento: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  horaEvento: { color: colores.azul, fontSize: 11, fontWeight: '800' },
  tituloEvento: { color: colores.texto, fontSize: 14, fontWeight: '800', marginTop: 8 },
  detalleEvento: { color: colores.textoSecundario, fontSize: 11, marginTop: 5 },
  descripcionEvento: { color: colores.texto, fontSize: 11, lineHeight: 16, marginTop: 7 },
  recordatorio: { color: colores.azul, fontSize: 10, fontWeight: '600', marginTop: 8 },
  accionesEvento: { borderTopColor: colores.borde, borderTopWidth: 1, flexDirection: 'row', justifyContent: 'space-between', marginTop: 11, paddingTop: 9 },
  accionCompletar: { color: '#287A56', fontSize: 10, fontWeight: '700' },
  accionCancelar: { color: '#B54747', fontSize: 10, fontWeight: '700' },
  vacio: { alignItems: 'center', backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 16, borderWidth: 1, padding: 22 },
  iconoVacio: { color: colores.azul, fontSize: 26 },
  tituloVacio: { color: colores.texto, fontSize: 13, fontWeight: '700', marginTop: 6 },
  detalleVacio: { color: colores.textoSecundario, fontSize: 11, marginTop: 5, textAlign: 'center' },
  seccionProximos: { marginTop: 22 },
  filaProximo: { alignItems: 'center', backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 14, borderWidth: 1, flexDirection: 'row', marginBottom: 8, padding: 10 },
  fechaProximo: { alignItems: 'center', backgroundColor: colores.azulClaro, borderRadius: 12, height: 44, justifyContent: 'center', marginRight: 11, width: 44 },
  diaProximo: { color: colores.azulOscuro, fontSize: 16, fontWeight: '800' },
  mesProximo: { color: colores.azul, fontSize: 8, fontWeight: '700', marginTop: 1, textTransform: 'uppercase' },
  contenidoProximo: { flex: 1 },
  tituloProximo: { color: colores.texto, fontSize: 12, fontWeight: '700' },
  detalleProximo: { color: colores.textoSecundario, fontSize: 10, marginTop: 4 },
  flechaProximo: { color: colores.textoSecundario, fontSize: 23, marginLeft: 6 },
});
