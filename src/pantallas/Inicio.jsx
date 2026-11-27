import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BarraInicio from '../componenetes/BarraInicio';
import FilaActividad from '../componenetes/plantillas/FilaActividad';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import TarjetaResumen from '../componenetes/plantillas/TarjetaResumen';
import colores from '../componenetes/plantillas/colores';

export default function Inicio() {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.container}>
      <BarraInicio />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.saludo}>
          <View>
            <Text style={styles.tituloSaludo}>¡Hola, estudiante!</Text>
            <Text style={styles.subtituloSaludo}>Aquí tienes tu resumen académico.</Text>
          </View>
          <View style={styles.notificaciones}>
            <Text style={styles.iconoNotificacion}>🔔</Text>
            <View style={styles.indicador} />
          </View>
        </View>

        <View style={styles.periodo}>
          <View>
            <Text style={styles.periodoEtiqueta}>PERIODO ACADÉMICO</Text>
            <Text style={styles.periodoTitulo}>Segundo semestre</Text>
          </View>
          <View style={styles.periodoAnio}>
            <Text style={styles.anioTexto}>2026</Text>
          </View>
        </View>

        <View style={styles.tituloSeccion}>
          <Text style={styles.titulo}>Tu resumen</Text>
          <Text style={styles.verMas}>Esta semana</Text>
        </View>
        <View style={styles.filaTarjetas}>
          <TarjetaResumen
            icono="✓"
            etiqueta="Tareas pendientes"
            valor="3"
            detalle="1 vence pronto"
          />
          <TarjetaResumen
            icono="▤"
            etiqueta="Evaluaciones"
            valor="2"
            detalle="Próximos 7 días"
            tono="#FFF2DE"
          />
        </View>
        <View style={[styles.filaTarjetas, styles.segundaFila]}>
          <TarjetaResumen
            icono="↗"
            etiqueta="Promedio"
            valor="88%"
            detalle="Buen trabajo"
            tono="#E5F5EE"
          />
          <TarjetaResumen
            icono="◎"
            etiqueta="Metas logradas"
            valor="70%"
            detalle="7 de 10 metas"
          />
        </View>

        <View style={styles.tituloSeccion}>
          <Text style={styles.titulo}>Próximas actividades</Text>
          <Text style={styles.verMas}>Ver todas</Text>
        </View>
        <View style={styles.tarjetaLista}>
          <FilaActividad
            icono="▤"
            titulo="Ensayo de ciencias"
            subtitulo="Biología · Entrega"
            hora="Hoy, 4:00"
            tono="#FFF2DE"
          />
          <View style={styles.divisor} />
          <FilaActividad
            icono="◷"
            titulo="Evaluación de historia"
            subtitulo="Historia · Examen"
            hora="Mañana"
          />
          <View style={styles.divisor} />
          <FilaActividad
            icono="✓"
            titulo="Lectura: Capítulo 3"
            subtitulo="Literatura · Tarea"
            hora="Lun, 10:00"
            tono="#E5F5EE"
          />
        </View>

        <View style={styles.tituloSeccion}>
          <Text style={styles.titulo}>Horario de hoy</Text>
          <Text style={styles.verMas}>Viernes</Text>
        </View>
        <View style={styles.tarjetaLista}>
          <FilaActividad
            icono="A"
            titulo="Matemáticas"
            subtitulo="Aula 204 · Prof. García"
            hora="9:00"
          />
          <View style={styles.divisor} />
          <FilaActividad
            icono="B"
            titulo="Biología"
            subtitulo="Laboratorio · Prof. Ruiz"
            hora="11:00"
            tono="#E5F5EE"
          />
          <View style={styles.divisor} />
          <FilaActividad
            icono="H"
            titulo="Historia"
            subtitulo="Aula 108 · Prof. López"
            hora="1:00"
            tono="#FFF2DE"
          />
        </View>

        <View style={styles.evento}>
          <View style={styles.eventoIcono}>
            <Text style={styles.eventoSimbolo}>✦</Text>
          </View>
          <View style={styles.eventoContenido}>
            <Text style={styles.eventoEtiqueta}>PRÓXIMO EVENTO</Text>
            <Text style={styles.eventoTitulo}>Feria de ciencias</Text>
            <Text style={styles.eventoDetalle}>Sábado, 28 de noviembre · 10:00</Text>
          </View>
          <Text style={styles.flecha}>›</Text>
        </View>
      </ScrollView>
      <NavegacionInferior />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colores.azul,
  },
  scroll: {
    backgroundColor: colores.fondo,
    flex: 1,
  },
  contenido: {
    paddingBottom: 22,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  saludo: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  tituloSaludo: {
    color: colores.texto,
    fontSize: 22,
    fontWeight: '800',
  },
  subtituloSaludo: {
    color: colores.textoSecundario,
    fontSize: 13,
    marginTop: 5,
  },
  notificaciones: {
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 16,
    borderWidth: 1,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  iconoNotificacion: {
    color: colores.azulOscuro,
    fontSize: 21,
  },
  indicador: {
    backgroundColor: '#EF6A6A',
    borderColor: colores.blanco,
    borderRadius: 5,
    borderWidth: 1.5,
    height: 10,
    position: 'absolute',
    right: 8,
    top: 7,
    width: 10,
  },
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
  periodoEtiqueta: {
    color: '#B9D2EF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  periodoTitulo: {
    color: colores.blanco,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 5,
  },
  periodoAnio: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF1F',
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  anioTexto: {
    color: colores.blanco,
    fontSize: 13,
    fontWeight: '700',
  },
  tituloSeccion: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 3,
  },
  titulo: {
    color: colores.texto,
    fontSize: 17,
    fontWeight: '800',
  },
  verMas: {
    color: colores.azul,
    fontSize: 12,
    fontWeight: '600',
  },
  filaTarjetas: {
    flexDirection: 'row',
    gap: 11,
  },
  segundaFila: {
    marginTop: 11,
  },
  tarjetaLista: {
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 21,
    paddingHorizontal: 13,
  },
  divisor: {
    backgroundColor: colores.borde,
    height: 1,
    marginLeft: 51,
  },
  evento: {
    alignItems: 'center',
    backgroundColor: colores.azulClaro,
    borderColor: '#DCE9F8',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 8,
    padding: 14,
  },
  eventoIcono: {
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderRadius: 13,
    height: 42,
    justifyContent: 'center',
    marginRight: 12,
    width: 42,
  },
  eventoSimbolo: {
    color: colores.azul,
    fontSize: 20,
  },
  eventoContenido: {
    flex: 1,
  },
  eventoEtiqueta: {
    color: colores.azul,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  eventoTitulo: {
    color: colores.texto,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 3,
  },
  eventoDetalle: {
    color: colores.textoSecundario,
    fontSize: 10,
    marginTop: 3,
  },
  flecha: {
    color: colores.azul,
    fontSize: 25,
    marginLeft: 8,
  },
});
