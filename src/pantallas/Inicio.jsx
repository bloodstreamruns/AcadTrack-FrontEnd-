import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FilaActividad from '../componenetes/plantillas/FilaActividad';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import TarjetaResumen from '../componenetes/plantillas/TarjetaResumen';
import colores from '../componenetes/plantillas/colores';
import { useAutenticacion } from '../componenetes/inicio-de-sesion/AutenticacionContext';
import { useAdministracionAcademica } from '../componenetes/administracionAcademica/AdministracionAcademicaContext';
import { apiCliente } from '../configuracion/api';

const listasVacias = {
  tareas: [],
  evaluaciones: [],
  calificaciones: [],
  metas: [],
  eventos: [],
  horarios: [],
};

const nombresListas = Object.keys(listasVacias);

export default function Inicio() {
  const { usuarioActual } = useAutenticacion();
  const { periodos } = useAdministracionAcademica();
  const estudianteId = usuarioActual?.estudiante?.id;
  const [datos, setDatos] = useState(listasVacias);
  const [errorApi, setErrorApi] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activa = true;
    setCargando(true);
    setErrorApi('');

    const solicitudes = [
      apiCliente.get('/tareas/tareas'),
      apiCliente.get('/evaluaciones'),
      apiCliente.get('/calificaciones'),
      estudianteId
        ? apiCliente.get('/metas', { params: { estudianteId } })
        : Promise.resolve({ data: [] }),
      estudianteId
        ? apiCliente.get('/eventos', { params: { estudianteId } })
        : Promise.resolve({ data: [] }),
      apiCliente.get('/horarios/horarios'),
    ];

    Promise.allSettled(solicitudes).then((resultados) => {
      if (!activa) return;

      const errores = [];
      const listas = resultados.map((resultado, indice) => {
        if (resultado.status === 'rejected') {
          const error = resultado.reason?.response?.data?.mensaje
            || resultado.reason?.response?.data?.error
            || resultado.reason?.message
            || String(resultado.reason);
          errores.push(
            `${nombresListas[indice]}: ${error}`,
          );
          return [];
        }

        if (!Array.isArray(resultado.value.data)) {
          errores.push(`La API devolvió un formato inválido para ${nombresListas[indice]}.`);
          return [];
        }
        return resultado.value.data;
      });

      if (!estudianteId) {
        errores.push('No hay un perfil de estudiante asociado para consultar metas y eventos.');
      }

      setDatos(Object.fromEntries(nombresListas.map((nombre, indice) => [nombre, listas[indice]])));
      setErrorApi(errores.join('\n'));
      setCargando(false);
    });

    return () => {
      activa = false;
    };
  }, [estudianteId]);

  const periodoActual = periodos.find((periodo) => periodo.estado === 'Activo') || periodos[0];
  const tareasPendientes = datos.tareas.filter(
    (tarea) => String(tarea.estado).toLocaleLowerCase() === 'pendiente',
  );
  const evaluacionesProximas = datos.evaluaciones.filter((evaluacion) =>
    estaEnLosProximosSieteDias(evaluacion.fecha),
  );
  const calificacionesValidas = datos.calificaciones.filter((calificacion) => {
    const maxima = Number(calificacion.notaMaxima);
    const nota = Number(calificacion.nota);
    return Number.isFinite(nota) && nota >= 0 && maxima > 0;
  });
  const promedio = calificacionesValidas.length
    ? Math.round(
      calificacionesValidas.reduce(
        (total, calificacion) =>
          total + (Number(calificacion.nota) / Number(calificacion.notaMaxima)) * 100,
        0,
      ) / calificacionesValidas.length,
    )
    : null;
  const metasCompletadas = datos.metas.filter(
    (meta) => String(meta.estado).toLocaleLowerCase() === 'cumplida',
  ).length;
  const progresoMetas = datos.metas.length
    ? Math.round(
      datos.metas.reduce((total, meta) => {
        const objetivo = Number(meta.valorObjetivo);
          const actual = Number(meta.valorActual);
          const progreso = objetivo > 0 && Number.isFinite(actual)
            ? Math.min(Math.max(actual / objetivo, 0), 1)
            : 0;
          return total + progreso;
      }, 0) / datos.metas.length * 100,
    )
    : null;

  const proximasActividades = useMemo(() => [
    ...datos.tareas.map((tarea) => ({
      id: `tarea-${tarea.id ?? tarea.fechaEntrega}`,
      titulo: tarea.descripcion,
      subtitulo: 'Tarea',
      fecha: tarea.fechaEntrega,
      estado: tarea.estado,
      icono: '✓',
      categoria: 'tarea',
    })),
    ...datos.evaluaciones.map((evaluacion) => ({
      id: `evaluacion-${evaluacion.id ?? evaluacion.fecha}`,
      titulo: evaluacion.titulo,
      subtitulo: evaluacion.tipo || 'Evaluación',
      fecha: evaluacion.fecha,
      estado: evaluacion.estado,
      icono: '◷',
      categoria: 'evaluacion',
    })),
    ...datos.eventos.map((evento) => ({
      id: `evento-${evento.id ?? evento.fechaInicio}`,
      titulo: evento.titulo,
      subtitulo: evento.tipo || 'Evento',
      fecha: evento.fechaInicio,
      estado: evento.estado,
      icono: '✦',
      categoria: 'evento',
    })),
  ]
    .map((actividad) => ({ ...actividad, fechaNumero: new Date(actividad.fecha).getTime() }))
    .filter((actividad) =>
      Number.isFinite(actividad.fechaNumero)
      && actividad.fechaNumero >= Date.now()
      && !['completado', 'completada', 'cancelado', 'cancelada'].includes(
        String(actividad.estado).toLocaleLowerCase(),
      ),
    )
    .sort((a, b) => a.fechaNumero - b.fechaNumero)
    .slice(0, 3), [datos]);

  const aliasesDia = [
    ['domingo', 'dom'],
    ['lunes', 'lun'],
    ['martes', 'mar'],
    ['miércoles', 'miercoles', 'mié', 'mie'],
    ['jueves', 'jue'],
    ['viernes', 'vie'],
    ['sábado', 'sabado', 'sáb', 'sab'],
  ][new Date().getDay()];
  const horariosDeHoy = datos.horarios.filter((horario) =>
    aliasesDia.some((alias) => String(horario.dias).toLocaleLowerCase().includes(alias)),
  );
  const siguienteEvento = proximasActividades.find((actividad) => actividad.categoria === 'evento');

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.saludo}>
          <Text style={styles.tituloSaludo}>¡Hola, {usuarioActual?.nombre || ''}!</Text>
          <Text style={styles.subtituloSaludo}>Tu información sincronizada con la API.</Text>
        </View>

        {errorApi ? <Text style={styles.errorApi}>{errorApi}</Text> : null}
        {cargando ? <Text style={styles.estadoApi}>Cargando información...</Text> : null}

        <View style={styles.periodo}>
          <View>
            <Text style={styles.periodoEtiqueta}>PERIODO ACADÉMICO</Text>
            <Text style={styles.periodoTitulo}>
              {periodoActual?.periodoquecursa || 'Sin periodo registrado'}
            </Text>
          </View>
          <View style={styles.periodoAnio}>
            <Text style={styles.anioTexto}>{periodoActual?.['año'] || '—'}</Text>
          </View>
        </View>

        <View style={styles.tituloSeccion}>
          <Text style={styles.titulo}>Tu resumen</Text>
          <Text style={styles.verMas}>Datos actuales</Text>
        </View>
        <View style={styles.filaTarjetas}>
          <TarjetaResumen
            icono="✓"
            etiqueta="Tareas pendientes"
            valor={cargando ? '—' : String(tareasPendientes.length)}
            detalle={tareasPendientes.length ? 'En tu lista de tareas' : 'Sin tareas pendientes'}
          />
          <TarjetaResumen
            icono="▤"
            etiqueta="Evaluaciones"
            valor={cargando ? '—' : String(evaluacionesProximas.length)}
            detalle="Próximos 7 días"
            tono="#FFF2DE"
          />
        </View>
        <View style={[styles.filaTarjetas, styles.segundaFila]}>
          <TarjetaResumen
            icono="↗"
            etiqueta="Promedio"
            valor={cargando ? '—' : promedio === null ? '—' : `${promedio}%`}
            detalle={promedio === null ? 'Sin calificaciones' : 'Según tus calificaciones'}
            tono="#E5F5EE"
          />
          <TarjetaResumen
            icono="◎"
            etiqueta="Metas logradas"
            valor={cargando ? '—' : progresoMetas === null ? '—' : `${progresoMetas}%`}
            detalle={datos.metas.length ? `${metasCompletadas} de ${datos.metas.length} cumplidas` : 'Sin metas registradas'}
          />
        </View>

        <View style={styles.tituloSeccion}>
          <Text style={styles.titulo}>Próximas actividades</Text>
        </View>
        <View style={styles.tarjetaLista}>
          {proximasActividades.length ? proximasActividades.map((actividad, indice) => (
            <View key={actividad.id}>
              {indice > 0 ? <View style={styles.divisor} /> : null}
              <FilaActividad
                icono={actividad.icono}
                titulo={actividad.titulo || 'Sin título'}
                subtitulo={actividad.subtitulo}
                hora={formatearFecha(actividad.fecha)}
              />
            </View>
          )) : (
            <Text style={styles.estadoVacio}>
              {cargando ? 'Cargando actividades...' : 'No hay actividades próximas.'}
            </Text>
          )}
        </View>

        <View style={styles.tituloSeccion}>
          <Text style={styles.titulo}>Horario de hoy</Text>
        </View>
        <View style={styles.tarjetaLista}>
          {horariosDeHoy.length ? horariosDeHoy.map((horario, indice) => (
            <View key={horario.id || `${horario.asignatura}-${indice}`}>
              {indice > 0 ? <View style={styles.divisor} /> : null}
              <FilaActividad
                icono="◷"
                titulo={horario.asignatura || 'Asignatura'}
                subtitulo={[horario.aulas, horario.dias].filter(Boolean).join(' · ')}
                hora={horario.horas || ''}
              />
            </View>
          )) : (
            <Text style={styles.estadoVacio}>
              {cargando ? 'Cargando horarios...' : 'No hay horarios para hoy.'}
            </Text>
          )}
        </View>

        {siguienteEvento ? (
          <View style={styles.evento}>
            <View style={styles.eventoIcono}>
              <Text style={styles.eventoSimbolo}>✦</Text>
            </View>
            <View style={styles.eventoContenido}>
              <Text style={styles.eventoEtiqueta}>PRÓXIMO EVENTO</Text>
              <Text style={styles.eventoTitulo}>{siguienteEvento.titulo}</Text>
              <Text style={styles.eventoDetalle}>{formatearFecha(siguienteEvento.fecha)}</Text>
            </View>
            <Text style={styles.flecha}>›</Text>
          </View>
        ) : null}
      </ScrollView>
      <NavegacionInferior />
    </SafeAreaView>
  );
}

function estaEnLosProximosSieteDias(fecha) {
  const fechaNumero = new Date(fecha).getTime();
  const ahora = Date.now();
  return Number.isFinite(fechaNumero)
    && fechaNumero >= ahora
    && fechaNumero <= ahora + 7 * 24 * 60 * 60 * 1000;
}

function formatearFecha(fecha) {
  const valor = new Date(fecha);
  if (Number.isNaN(valor.getTime())) return 'Sin fecha';
  return valor.toLocaleString('es', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colores.azul },
  scroll: { backgroundColor: colores.fondo, flex: 1 },
  contenido: { paddingBottom: 22, paddingHorizontal: 20, paddingTop: 12 },
  saludo: { marginBottom: 20 },
  tituloSaludo: { color: colores.texto, fontSize: 22, fontWeight: '800' },
  subtituloSaludo: { color: colores.textoSecundario, fontSize: 13, marginTop: 5 },
  errorApi: { color: '#B54747', fontSize: 12, marginBottom: 10 },
  estadoApi: { color: colores.textoSecundario, fontSize: 12, marginBottom: 10 },
  periodo: {
    alignItems: 'center',
    backgroundColor: colores.azulOscuro,
    borderRadius: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 23,
    paddingHorizontal: 17,
    paddingVertical: 15,
  },
  periodoEtiqueta: { color: '#B9D2EF', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  periodoTitulo: { color: colores.blanco, fontSize: 16, fontWeight: '700', marginTop: 5 },
  periodoAnio: { alignItems: 'center', backgroundColor: '#FFFFFF1F', borderRadius: 11, paddingHorizontal: 12, paddingVertical: 8 },
  anioTexto: { color: colores.blanco, fontSize: 13, fontWeight: '700' },
  tituloSeccion: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12, marginTop: 3 },
  titulo: { color: colores.texto, fontSize: 17, fontWeight: '800' },
  verMas: { color: colores.azul, fontSize: 12, fontWeight: '600' },
  filaTarjetas: { flexDirection: 'row', gap: 11 },
  segundaFila: { marginTop: 11, marginBottom: 21 },
  tarjetaLista: { backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 18, borderWidth: 1, marginBottom: 21, paddingHorizontal: 13 },
  divisor: { backgroundColor: colores.borde, height: 1, marginLeft: 51 },
  estadoVacio: { color: colores.textoSecundario, fontSize: 12, paddingVertical: 16, textAlign: 'center' },
  evento: { alignItems: 'center', backgroundColor: colores.azulClaro, borderColor: '#DCE9F8', borderRadius: 18, borderWidth: 1, flexDirection: 'row', marginBottom: 8, padding: 14 },
  eventoIcono: { alignItems: 'center', backgroundColor: colores.blanco, borderRadius: 13, height: 42, justifyContent: 'center', marginRight: 12, width: 42 },
  eventoSimbolo: { color: colores.azul, fontSize: 20 },
  eventoContenido: { flex: 1 },
  eventoEtiqueta: { color: colores.azul, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  eventoTitulo: { color: colores.texto, fontSize: 14, fontWeight: '700', marginTop: 3 },
  eventoDetalle: { color: colores.textoSecundario, fontSize: 10, marginTop: 3 },
  flecha: { color: colores.azul, fontSize: 25, marginLeft: 8 },
});
