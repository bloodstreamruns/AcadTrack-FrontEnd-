import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import colores from '../componenetes/plantillas/colores';

const pestañas = ['Horarios', 'Tareas', 'Evaluaciones'];
const dias = [
  { letra: 'L', fecha: '30' },
  { letra: 'M', fecha: '1' },
  { letra: 'X', fecha: '2' },
  { letra: 'J', fecha: '3' },
  { letra: 'V', fecha: '4' },
  { letra: 'S', fecha: '5' },
  { letra: 'D', fecha: '6' },
];

const clases = [
  { hora: '08:00', fin: '09:30', codigo: 'IS-201', nombre: 'Estructuras de datos', lugar: 'Aula 204 · Carlos García', tono: colores.azul },
  { hora: '10:00', fin: '11:30', codigo: 'IS-202', nombre: 'Bases de datos I', lugar: 'Laboratorio 2 · Ana Ruiz', tono: colores.verde },
  { hora: '13:00', fin: '14:30', codigo: 'IS-301', nombre: 'Ingeniería de software', lugar: 'Aula 108 · Marta López', tono: colores.naranja },
];

const tareas = [
  { tipo: 'ENTREGA', titulo: 'Proyecto de bases de datos', asignatura: 'Bases de datos I · IS-202', fecha: 'Martes, 1 dic. · 23:59', prioridad: 'Prioridad alta', icono: '▤', tono: '#FFF2DE', color: '#A86416' },
  { tipo: 'TAREA', titulo: 'Ejercicios de árboles', asignatura: 'Estructuras de datos · IS-201', fecha: 'Jueves, 3 dic. · 18:00', prioridad: 'Prioridad media', icono: '✓', tono: colores.azulClaro, color: colores.azul },
  { tipo: 'LECTURA', titulo: 'Capítulo 4: diseño de sistemas', asignatura: 'Ingeniería de software · IS-301', fecha: 'Viernes, 4 dic. · 20:00', prioridad: 'Prioridad baja', icono: '▧', tono: '#E5F5EE', color: '#287A56' },
];

const evaluaciones = [
  { tipo: 'PARCIAL', titulo: 'Examen de estructuras', asignatura: 'Estructuras de datos · IS-201', fecha: 'Jueves, 3 de diciembre · 10:00', lugar: 'Aula 204' },
  { tipo: 'PRESENTACIÓN', titulo: 'Defensa del proyecto', asignatura: 'Bases de datos I · IS-202', fecha: 'Lunes, 7 de diciembre · 13:30', lugar: 'Laboratorio 2' },
];

export default function HorariosActividades() {
  const [pestañaActiva, setPestañaActiva] = useState('Horarios');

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
            Vista previa con datos de muestra. La sincronización y las acciones estarán disponibles más adelante.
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
            <View style={styles.encabezadoSemana}>
              <View>
                <Text style={styles.tituloSeccion}>Esta semana</Text>
                <Text style={styles.detalleSemana}>30 de nov. – 6 de dic., 2026</Text>
              </View>
              <View style={styles.navegacionSemana}>
                <Text style={styles.flechaSemana}>‹</Text>
                <Text style={styles.flechaSemana}>›</Text>
              </View>
            </View>
            <View style={styles.tarjetaDias}>
              {dias.map((dia, indice) => (
                <View key={dia.fecha} style={styles.dia}>
                  <Text style={[styles.letraDia, indice === 0 && styles.diaActivoTexto]}>{dia.letra}</Text>
                  <View style={[styles.fechaDia, indice === 0 && styles.fechaDiaActiva]}>
                    <Text style={[styles.numeroDia, indice === 0 && styles.diaActivoTexto]}>{dia.fecha}</Text>
                  </View>
                  <View style={[styles.puntoDia, [0, 2, 4].includes(indice) && styles.puntoDiaVisible]} />
                </View>
              ))}
            </View>

            <View style={styles.encabezadoLista}>
              <View>
                <Text style={styles.tituloSeccion}>Lunes, 30 de noviembre</Text>
                <Text style={styles.detalleSemana}>3 clases programadas</Text>
              </View>
              <View style={styles.botonAgregar}>
                <Text style={styles.mas}>+</Text>
                <Text style={styles.textoAgregar}>Agregar</Text>
              </View>
            </View>
            <View style={styles.listaClases}>
              {clases.map((clase, indice) => (
                <View key={clase.codigo} style={styles.filaClase}>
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
            </View>
          </>
        ) : null}

        {pestañaActiva === 'Tareas' ? (
          <>
            <View style={styles.encabezadoLista}>
              <View>
                <Text style={styles.tituloSeccion}>Tareas pendientes</Text>
                <Text style={styles.detalleSemana}>3 actividades por completar</Text>
              </View>
              <View style={styles.botonAgregar}>
                <Text style={styles.mas}>+</Text>
                <Text style={styles.textoAgregar}>Agregar</Text>
              </View>
            </View>
            <View style={styles.filtros}>
              <View style={styles.filtroActivo}><Text style={styles.textoFiltroActivo}>Todas</Text></View>
              <View style={styles.filtro}><Text style={styles.textoFiltro}>Pendientes</Text></View>
              <View style={styles.filtro}><Text style={styles.textoFiltro}>Completadas</Text></View>
            </View>
            {tareas.map((tarea) => <TarjetaActividad key={tarea.titulo} actividad={tarea} />)}
          </>
        ) : null}

        {pestañaActiva === 'Evaluaciones' ? (
          <>
            <View style={styles.encabezadoLista}>
              <View>
                <Text style={styles.tituloSeccion}>Próximas evaluaciones</Text>
                <Text style={styles.detalleSemana}>Tus siguientes fechas importantes</Text>
              </View>
              <View style={styles.botonAgregar}>
                <Text style={styles.mas}>+</Text>
                <Text style={styles.textoAgregar}>Agregar</Text>
              </View>
            </View>
            {evaluaciones.map((evaluacion) => (
              <View key={evaluacion.titulo} style={styles.tarjetaEvaluacion}>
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
          </>
        ) : null}

        <View style={styles.nota}>
          <Text style={styles.textoNota}>Los horarios y actividades de esta pantalla son solo ilustrativos.</Text>
        </View>
      </ScrollView>
      <NavegacionInferior />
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
  encabezadoSemana: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 11 },
  tituloSeccion: { color: colores.texto, fontSize: 16, fontWeight: '800' },
  detalleSemana: { color: colores.textoSecundario, fontSize: 10, marginTop: 4 },
  navegacionSemana: { flexDirection: 'row', gap: 7 },
  flechaSemana: { backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 10, borderWidth: 1, color: colores.azul, fontSize: 21, height: 34, lineHeight: 30, textAlign: 'center', width: 34 },
  tarjetaDias: { backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 16, borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, paddingHorizontal: 8, paddingVertical: 11 },
  dia: { alignItems: 'center', flex: 1 },
  letraDia: { color: colores.textoSecundario, fontSize: 10, fontWeight: '600' },
  diaActivoTexto: { color: colores.blanco },
  fechaDia: { alignItems: 'center', borderRadius: 12, height: 31, justifyContent: 'center', marginTop: 6, width: 31 },
  fechaDiaActiva: { backgroundColor: colores.azul },
  numeroDia: { color: colores.texto, fontSize: 11, fontWeight: '700' },
  puntoDia: { backgroundColor: 'transparent', borderRadius: 2, height: 4, marginTop: 4, width: 4 },
  puntoDiaVisible: { backgroundColor: colores.azul },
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
