import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAutenticacion } from '../componenetes/inicio-de-sesion/AutenticacionContext';
import { useAdministracionAcademica } from '../componenetes/administracionAcademica/AdministracionAcademicaContext';
import { apiCliente } from '../configuracion/api';
import {
  BotonAccion,
  CampoFormulario,
  EtiquetaEstado,
  esFechaISOValida,
  ModalFormulario,
  SelectorChips,
} from '../componenetes/plantillas/ComponentesAcademicos';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import colores from '../componenetes/plantillas/colores';

const hoy = fechaLocal(new Date());

export default function MetasAcademicas() {
  const { usuarioActual } = useAutenticacion();
  const { asignaturas } = useAdministracionAcademica();
  const [metas, setMetas] = useState([]);
  const [errorApi, setErrorApi] = useState('');
  const [cargando, setCargando] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [metaProgreso, setMetaProgreso] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaLimite, setFechaLimite] = useState('');
  const [valorObjetivo, setValorObjetivo] = useState('');
  const [valorActual, setValorActual] = useState('');
  const [unidad, setUnidad] = useState('');
  const [asignaturaId, setAsignaturaId] = useState('');
  const [nuevoProgreso, setNuevoProgreso] = useState('');

  useEffect(() => {
    const estudianteId = usuarioActual?.estudiante?.id;
    if (!estudianteId) {
      setCargando(false);
      setErrorApi('Completa el perfil de estudiante para usar tus metas.');
      return;
    }

    apiCliente.get('/metas', { params: { estudianteId } })
      .then(({ data }) => setMetas(data))
      .catch((error) => setErrorApi(error.response?.data?.error || error.message))
      .finally(() => setCargando(false));
  }, [usuarioActual?.estudiante?.id]);

  const activas = metas.filter((meta) => meta.estado !== 'Cancelada');
  const completadas = metas.filter((meta) => meta.estado === 'Cumplida').length;
  const avancePromedio = activas.length
    ? Math.round(
      activas.reduce((total, meta) => total + porcentajeMeta(meta), 0) / activas.length,
    )
    : 0;

  async function crearMeta() {
    if (!usuarioActual?.estudiante?.id) {
      Alert.alert('Estudiante requerido', 'Completa el perfil de estudiante antes de crear una meta.');
      return;
    }

    const objetivo = Number(valorObjetivo);
    const actual = Number(valorActual);
    const fechaTope = new Date(`${fechaLimite}T00:00:00`);
    const fechaInicioMeta = new Date(`${fechaInicio}T00:00:00`);
    const fechaActual = new Date(`${hoy}T00:00:00`);

    if (titulo.trim().length < 3 || titulo.trim().length > 150) {
      Alert.alert('Título inválido', 'El título debe tener entre 3 y 150 caracteres.');
      return;
    }
    if (!esFechaISOValida(fechaLimite) || Number.isNaN(fechaTope.getTime()) || fechaTope < fechaActual) {
      Alert.alert('Fecha límite inválida', 'La fecha límite debe ser válida y no anterior a hoy.');
      return;
    }
    if (
      !esFechaISOValida(fechaInicio) ||
      Number.isNaN(fechaInicioMeta.getTime()) ||
      fechaTope < fechaInicioMeta
    ) {
      Alert.alert('Rango de fechas inválido', 'La fecha límite no puede ser anterior a la fecha de inicio.');
      return;
    }
    if (!Number.isInteger(objetivo) || objetivo < 1) {
      Alert.alert('Objetivo inválido', 'El valor objetivo debe ser un entero mayor o igual a 1.');
      return;
    }
    if (valorActual.trim() === '' || !Number.isFinite(actual) || actual < 0 || actual > objetivo) {
      Alert.alert('Progreso inválido', 'El valor actual debe ser no negativo y no superar el objetivo.');
      return;
    }
    if (!unidad.trim()) {
      Alert.alert('Unidad obligatoria', 'Ingresa la unidad de medida de la meta.');
      return;
    }

    try {
      const { data } = await apiCliente.post('/metas/guardar', {
        titulo: titulo.trim(),
        descripcion: descripcion.trim(),
        fechaInicio,
        fechaLimite,
        valorObjetivo: objetivo,
        valorActual: actual,
        unidad: unidad.trim(),
        estudianteId: Number(usuarioActual.estudiante.id),
        ...(asignaturaId ? { asignaturaId: Number(asignaturaId) } : {}),
      });
      setMetas((actuales) => [...actuales, data]);
      limpiarFormulario();
      Alert.alert('Meta creada', 'La meta se guardó correctamente.');
    } catch (error) {
      Alert.alert('No se pudo crear la meta', error.response?.data?.error || error.message);
    }
  }

  async function guardarProgreso() {
    if (!metaProgreso || metaProgreso.estado === 'Cancelada') {
      Alert.alert('Meta no disponible', 'No se puede actualizar una meta cancelada.');
      return;
    }

    const valor = Number(nuevoProgreso);
    if (!Number.isFinite(valor) || valor < 0 || valor > metaProgreso.valorObjetivo) {
      Alert.alert('Progreso inválido', 'El valor debe ser no negativo y no superar el objetivo.');
      return;
    }

    try {
      const { data } = await apiCliente.put(`/metas/progreso?id=${metaProgreso.id}`, {
        valorActual: valor,
      });
      setMetas((actuales) => actuales.map((meta) => meta.id === data.id ? data : meta));
      setMetaProgreso(null);
      setNuevoProgreso('');
      Alert.alert('Progreso actualizado', 'El cambio se guardó correctamente.');
    } catch (error) {
      Alert.alert('No se pudo guardar el progreso', error.response?.data?.error || error.message);
    }
  }

  function cancelarMeta(meta) {
    if (meta.estado === 'Cancelada') {
      return;
    }
    Alert.alert('Cancelar meta', `¿Deseas cancelar “${meta.titulo}”?`, [
      { text: 'Volver', style: 'cancel' },
      {
        text: 'Cancelar meta',
        style: 'destructive',
        onPress: async () => {
          try {
            const { data } = await apiCliente.put(`/metas/cancelar?id=${meta.id}`, {
              cancelada: true,
            });
            setMetas((actuales) => actuales.map((item) => item.id === data.id ? data : item));
          } catch (error) {
            Alert.alert('No se pudo cancelar', error.response?.data?.error || error.message);
          }
        },
      },
    ]);
  }

  function limpiarFormulario() {
    setModalVisible(false);
    setTitulo('');
    setDescripcion('');
    setFechaInicio('');
    setFechaLimite('');
    setValorObjetivo('');
    setValorActual('');
    setUnidad('');
    setAsignaturaId('');
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.contenedor}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <View style={styles.encabezado}>
          <Text style={styles.marca}>HOMEROOM</Text>
          <Text style={styles.titulo}>Metas académicas</Text>
          <Text style={styles.subtitulo}>Define objetivos y mide tu progreso paso a paso.</Text>
        </View>
        {errorApi ? <Text style={styles.errorApi}>{errorApi}</Text> : null}
        {cargando ? <Text style={styles.errorApi}>Cargando metas...</Text> : null}

        <View style={styles.tarjetaResumen}>
          <View style={styles.filaResumen}>
            <View>
              <Text style={styles.etiquetaResumen}>PROGRESO PROMEDIO</Text>
              <Text style={styles.valorResumen}>{avancePromedio}%</Text>
            </View>
            <View style={styles.resumenSecundario}>
              <Text style={styles.valorSecundario}>{completadas}/{metas.length}</Text>
              <Text style={styles.etiquetaSecundaria}>metas cumplidas</Text>
            </View>
          </View>
          <View style={styles.fondoBarra}>
            <View style={[styles.barraProgreso, { width: `${avancePromedio}%` }]} />
          </View>
        </View>

        <View style={styles.encabezadoMetas}>
          <View>
            <Text style={styles.tituloSeccion}>Mis objetivos</Text>
            <Text style={styles.subtituloLista}>{activas.length} metas activas</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={() => setModalVisible(true)} style={styles.botonNueva}>
            <Text style={styles.textoBotonNueva}>+ Nueva meta</Text>
          </Pressable>
        </View>

        {metas.length ? (
          metas.map((meta) => (
            <TarjetaMeta
              asignatura={asignaturas.find((item) => String(item.id) === String(meta.asignaturaId))}
              key={meta.id}
              meta={meta}
              onActualizar={() => {
                setMetaProgreso(meta);
                setNuevoProgreso(String(meta.valorActual));
              }}
              onCancelar={() => cancelarMeta(meta)}
            />
          ))
        ) : (
          <View style={styles.vacio}>
            <Text style={styles.tituloVacio}>Aún no tienes metas</Text>
            <Text style={styles.detalleVacio}>Crea una meta para empezar a medir tu avance.</Text>
          </View>
        )}
        <View style={styles.nota}>
          <Text style={styles.notaTexto}>
            El estado y porcentaje se calculan y persisten en la API.
          </Text>
        </View>
      </ScrollView>

      <NavegacionInferior />

      <ModalFormulario onClose={limpiarFormulario} titulo="Crear meta académica" visible={modalVisible}>
        <CampoFormulario etiqueta="Título (3–150 caracteres)" maxLength={150} onChangeText={setTitulo} placeholder="Ej. Completar 20 ejercicios" valor={titulo} />
        <CampoFormulario etiqueta="Descripción" multiline onChangeText={setDescripcion} placeholder="Detalles de la meta académica" valor={descripcion} />
        <CampoFormulario etiqueta="Fecha de inicio (AAAA-MM-DD)" onChangeText={setFechaInicio} placeholder="AAAA-MM-DD" valor={fechaInicio} />
        <CampoFormulario etiqueta="Fecha límite (AAAA-MM-DD)" onChangeText={setFechaLimite} placeholder="AAAA-MM-DD" valor={fechaLimite} />
        <CampoFormulario etiqueta="Valor objetivo (entero ≥ 1)" keyboardType="numeric" onChangeText={setValorObjetivo} placeholder="20" valor={valorObjetivo} />
        <CampoFormulario etiqueta="Valor actual (0–objetivo)" keyboardType="numeric" onChangeText={setValorActual} placeholder="Ingresa el valor actual" valor={valorActual} />
        <CampoFormulario etiqueta="Unidad de medida" maxLength={40} onChangeText={setUnidad} placeholder="Ingresa la unidad" valor={unidad} />
        <SelectorChips
          etiqueta="Asignatura relacionada (opcional)"
          onChange={setAsignaturaId}
          opciones={[
            { etiqueta: 'Ninguna', valor: '' },
            ...asignaturas.map((asignatura) => ({
              etiqueta: asignatura.codigo,
              valor: String(asignatura.id),
            })),
          ]}
          valor={asignaturaId}
        />
        <BotonAccion onPress={crearMeta} texto="Crear meta" />
      </ModalFormulario>

      <ModalFormulario
        onClose={() => {
          setMetaProgreso(null);
          setNuevoProgreso('');
        }}
        titulo="Actualizar progreso"
        visible={Boolean(metaProgreso)}
      >
        {metaProgreso ? (
          <>
            <Text style={styles.metaModalTitulo}>{metaProgreso.titulo}</Text>
            <Text style={styles.metaModalDetalle}>
              Actual: {metaProgreso.valorActual} / {metaProgreso.valorObjetivo} {metaProgreso.unidad}
            </Text>
            <CampoFormulario
              etiqueta="Nuevo valor actual"
              keyboardType="numeric"
              onChangeText={setNuevoProgreso}
              placeholder="Escribe el progreso alcanzado"
              valor={nuevoProgreso}
            />
            <BotonAccion onPress={guardarProgreso} texto="Guardar progreso" />
          </>
        ) : null}
      </ModalFormulario>
    </SafeAreaView>
  );
}

function TarjetaMeta({ meta, asignatura, onActualizar, onCancelar }) {
  const porcentaje = porcentajeMeta(meta);
  const cancelada = meta.estado === 'Cancelada';

  return (
    <View style={[styles.tarjetaMeta, cancelada && styles.tarjetaCancelada]}>
      <View style={styles.filaTituloMeta}>
        <View style={styles.iconoMeta}>
          <Text style={styles.simboloMeta}>{meta.estado === 'Cumplida' ? '✓' : '◎'}</Text>
        </View>
        <View style={styles.contenidoTituloMeta}>
          <Text style={styles.tituloMeta}>{meta.titulo}</Text>
          <Text style={styles.detalleMeta}>
            {asignatura ? `${asignatura.nombre} · ` : ''}{meta.unidad}
          </Text>
        </View>
        <EtiquetaEstado estado={meta.estado} />
      </View>
      <View style={styles.filaValor}>
        <Text style={styles.valorActual}>
          {meta.valorActual} <Text style={styles.valorObjetivo}>/ {meta.valorObjetivo} {meta.unidad}</Text>
        </Text>
        <Text style={styles.porcentaje}>{porcentaje}%</Text>
      </View>
      <View style={styles.fondoBarraMeta}>
        <View style={[styles.barraMeta, { width: `${porcentaje}%` }, cancelada && styles.barraCancelada]} />
      </View>
      <View style={styles.filaFechas}>
        <Text style={styles.fechaMeta}>Inicio · {fechaCorta(meta.fechaInicio)}</Text>
        <Text style={styles.fechaMeta}>Límite · {fechaCorta(meta.fechaLimite)}</Text>
      </View>
      {!cancelada ? (
        <View style={styles.accionesMeta}>
          <BotonAccion onPress={onActualizar} texto="Actualizar progreso" />
          <Pressable accessibilityRole="button" onPress={onCancelar} style={styles.botonCancelar}>
            <Text style={styles.textoCancelar}>Cancelar meta</Text>
          </Pressable>
        </View>
      ) : (
        <Text style={styles.etiquetaCancelada}>Esta meta fue cancelada y no puede actualizarse.</Text>
      )}
    </View>
  );
}

function porcentajeMeta(meta) {
  if (!meta.valorObjetivo) {
    return 0;
  }
  return Math.min(100, Math.round((Number(meta.valorActual) / Number(meta.valorObjetivo)) * 100));
}

function estadoCalculado(actual, objetivo) {
  if (actual >= objetivo) {
    return 'Cumplida';
  }
  return actual > 0 ? 'En progreso' : 'Pendiente';
}

function fechaLocal(fecha) {
  const yyyy = fecha.getFullYear();
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const dd = String(fecha.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function fechaCorta(valor) {
  if (!valor) {
    return 'Sin fecha';
  }
  const [yyyy, mm, dd] = valor.split('-');
  return `${dd}/${mm}/${yyyy}`;
}

const styles = StyleSheet.create({
  contenedor: { backgroundColor: colores.fondo, flex: 1 },
  contenido: { paddingBottom: 22, paddingHorizontal: 20, paddingTop: 12 },
  encabezado: { marginBottom: 16 },
  marca: { color: colores.azul, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 8 },
  titulo: { color: colores.texto, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  subtitulo: { color: colores.textoSecundario, fontSize: 13, marginTop: 5 },
  errorApi: { color: '#B54747', marginBottom: 10 },
  tarjetaResumen: { backgroundColor: colores.azulOscuro, borderRadius: 18, marginBottom: 20, padding: 17 },
  filaResumen: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  etiquetaResumen: { color: '#B9D2EF', fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  valorResumen: { color: colores.blanco, fontSize: 29, fontWeight: '800', marginTop: 3 },
  resumenSecundario: { alignItems: 'flex-end' },
  valorSecundario: { color: colores.blanco, fontSize: 17, fontWeight: '800' },
  etiquetaSecundaria: { color: '#D5E5F8', fontSize: 10, marginTop: 3 },
  fondoBarra: { backgroundColor: '#FFFFFF30', borderRadius: 5, height: 8, overflow: 'hidden' },
  barraProgreso: { backgroundColor: '#77C9A3', borderRadius: 5, height: '100%' },
  encabezadoMetas: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  tituloSeccion: { color: colores.texto, fontSize: 17, fontWeight: '800' },
  subtituloLista: { color: colores.textoSecundario, fontSize: 10, marginTop: 3 },
  botonNueva: { backgroundColor: colores.azul, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  textoBotonNueva: { color: colores.blanco, fontSize: 11, fontWeight: '700' },
  tarjetaMeta: { backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 17, borderWidth: 1, marginBottom: 11, padding: 14 },
  tarjetaCancelada: { opacity: 0.8 },
  filaTituloMeta: { alignItems: 'center', flexDirection: 'row' },
  iconoMeta: { alignItems: 'center', backgroundColor: colores.azulClaro, borderRadius: 13, height: 38, justifyContent: 'center', marginRight: 10, width: 38 },
  simboloMeta: { color: colores.azul, fontSize: 19, fontWeight: '800' },
  contenidoTituloMeta: { flex: 1, paddingRight: 6 },
  tituloMeta: { color: colores.texto, fontSize: 13, fontWeight: '800' },
  detalleMeta: { color: colores.textoSecundario, fontSize: 10, marginTop: 4 },
  filaValor: { alignItems: 'baseline', flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
  valorActual: { color: colores.texto, fontSize: 14, fontWeight: '800' },
  valorObjetivo: { color: colores.textoSecundario, fontSize: 11, fontWeight: '500' },
  porcentaje: { color: colores.azul, fontSize: 12, fontWeight: '800' },
  fondoBarraMeta: { backgroundColor: '#E8EEF5', borderRadius: 5, height: 7, marginTop: 8, overflow: 'hidden' },
  barraMeta: { backgroundColor: colores.azul, borderRadius: 5, height: '100%' },
  barraCancelada: { backgroundColor: '#AAB4C0' },
  filaFechas: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 },
  fechaMeta: { color: colores.textoSecundario, fontSize: 9 },
  accionesMeta: { borderTopColor: colores.borde, borderTopWidth: 1, flexDirection: 'row', gap: 9, marginTop: 13, paddingTop: 11 },
  botonCancelar: { alignItems: 'center', borderColor: '#F0D8D8', borderRadius: 13, borderWidth: 1, justifyContent: 'center', paddingHorizontal: 11 },
  textoCancelar: { color: '#B54747', fontSize: 10, fontWeight: '700' },
  etiquetaCancelada: { color: colores.textoSecundario, fontSize: 10, marginTop: 12 },
  vacio: { alignItems: 'center', backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 16, borderWidth: 1, padding: 22 },
  tituloVacio: { color: colores.texto, fontSize: 13, fontWeight: '700' },
  detalleVacio: { color: colores.textoSecundario, fontSize: 11, marginTop: 5, textAlign: 'center' },
  nota: { backgroundColor: colores.azulClaro, borderRadius: 13, marginTop: 3, padding: 12 },
  notaTexto: { color: colores.azulOscuro, fontSize: 10, lineHeight: 15 },
  metaModalTitulo: { color: colores.texto, fontSize: 14, fontWeight: '700', marginBottom: 5 },
  metaModalDetalle: { color: colores.textoSecundario, fontSize: 11, marginBottom: 15 },
});
