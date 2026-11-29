import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import colores from '../componenetes/plantillas/colores';

const usuarios = [
  { iniciales: 'ML', nombre: 'María Fernanda López', correo: 'maria.lopez@universidad.edu', rol: 'Estudiante', activo: true },
  { iniciales: 'CG', nombre: 'Carlos García', correo: 'carlos.garcia@universidad.edu', rol: 'Docente', activo: true },
  { iniciales: 'AR', nombre: 'Ana Ruiz', correo: 'ana.ruiz@universidad.edu', rol: 'Administradora', activo: true },
  { iniciales: 'DL', nombre: 'Daniel López', correo: 'daniel.lopez@universidad.edu', rol: 'Estudiante', activo: false },
];

const filtros = ['Todos', 'Estudiantes', 'Docentes', 'Administradores'];

export default function GestionUsuarios() {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.contenedor}>
      <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
        <View style={styles.encabezado}>
          <Text style={styles.marca}>HOMEROOM</Text>
          <Text style={styles.titulo}>Gestión de usuarios</Text>
          <Text style={styles.subtitulo}>Administra las cuentas de la comunidad académica.</Text>
        </View>

        <View style={styles.resumen}>
          <View style={styles.resumenEncabezado}>
            <View>
              <Text style={styles.etiquetaResumen}>USUARIOS REGISTRADOS</Text>
              <Text style={styles.totalUsuarios}>248</Text>
            </View>
            <View style={styles.iconoResumen}>
              <Text style={styles.simboloResumen}>◎</Text>
            </View>
          </View>
          <View style={styles.divisorResumen} />
          <View style={styles.estadisticas}>
            <View style={styles.estadistica}>
              <View style={[styles.punto, styles.puntoActivo]} />
              <Text style={styles.textoEstadistica}>226 activos</Text>
            </View>
            <View style={styles.estadistica}>
              <View style={[styles.punto, styles.puntoInactivo]} />
              <Text style={styles.textoEstadistica}>22 inactivos</Text>
            </View>
          </View>
        </View>

        <View style={styles.aviso}>
          <Text style={styles.iconoAviso}>i</Text>
          <Text style={styles.textoAviso}>
            Vista de diseño con información de muestra. Las acciones de administración aún no están habilitadas.
          </Text>
        </View>

        <View style={styles.busqueda}>
          <Text style={styles.iconoBusqueda}>⌕</Text>
          <Text style={styles.placeholder}>Buscar por nombre o correo...</Text>
        </View>

        <Text style={styles.etiquetaFiltros}>Filtrar por rol</Text>
        <View style={styles.filtros}>
          {filtros.map((filtro, indice) => (
            <View key={filtro} style={[styles.filtro, indice === 0 && styles.filtroActivo]}>
              <Text style={[styles.textoFiltro, indice === 0 && styles.textoFiltroActivo]}>
                {filtro}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.encabezadoLista}>
          <View>
            <Text style={styles.tituloLista}>Usuarios</Text>
            <Text style={styles.subtituloLista}>Cuentas recientes de la plataforma</Text>
          </View>
          <View style={styles.botonAgregar}>
            <Text style={styles.mas}>+</Text>
            <Text style={styles.textoAgregar}>Agregar</Text>
          </View>
        </View>

        {usuarios.map((usuario) => (
          <View key={usuario.correo} style={styles.tarjetaUsuario}>
            <View style={styles.filaUsuario}>
              <View style={styles.avatar}>
                <Text style={styles.iniciales}>{usuario.iniciales}</Text>
              </View>
              <View style={styles.detalleUsuario}>
                <Text numberOfLines={1} style={styles.nombreUsuario}>{usuario.nombre}</Text>
                <Text numberOfLines={1} style={styles.correoUsuario}>{usuario.correo}</Text>
              </View>
              <Text style={styles.menuUsuario}>•••</Text>
            </View>
            <View style={styles.pieUsuario}>
              <View style={styles.rol}>
                <Text style={styles.textoRol}>{usuario.rol}</Text>
              </View>
              <View style={[styles.estado, usuario.activo ? styles.estadoActivo : styles.estadoInactivo]}>
                <View style={[styles.puntoEstado, usuario.activo ? styles.puntoActivo : styles.puntoInactivo]} />
                <Text style={[styles.textoEstado, usuario.activo ? styles.textoActivo : styles.textoInactivo]}>
                  {usuario.activo ? 'Activo' : 'Inactivo'}
                </Text>
              </View>
            </View>
          </View>
        ))}

        <View style={styles.nota}>
          <Text style={styles.textoNota}>Los perfiles y estados mostrados son ilustrativos.</Text>
        </View>
      </ScrollView>
      <NavegacionInferior />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: { backgroundColor: colores.fondo, flex: 1 },
  contenido: { paddingBottom: 22, paddingHorizontal: 20, paddingTop: 12 },
  encabezado: { marginBottom: 17 },
  marca: { color: colores.azul, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 8 },
  titulo: { color: colores.texto, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  subtitulo: { color: colores.textoSecundario, fontSize: 13, lineHeight: 19, marginTop: 5 },
  resumen: { backgroundColor: colores.azulOscuro, borderRadius: 18, marginBottom: 13, padding: 16 },
  resumenEncabezado: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  etiquetaResumen: { color: '#B9D2EF', fontSize: 9, fontWeight: '800', letterSpacing: 0.9 },
  totalUsuarios: { color: colores.blanco, fontSize: 30, fontWeight: '800', marginTop: 3 },
  iconoResumen: { alignItems: 'center', backgroundColor: '#FFFFFF1F', borderRadius: 14, height: 43, justifyContent: 'center', width: 43 },
  simboloResumen: { color: colores.blanco, fontSize: 23, fontWeight: '700' },
  divisorResumen: { backgroundColor: '#FFFFFF30', height: 1, marginVertical: 12 },
  estadisticas: { flexDirection: 'row', gap: 20 },
  estadistica: { alignItems: 'center', flexDirection: 'row' },
  punto: { borderRadius: 4, height: 7, marginRight: 6, width: 7 },
  puntoActivo: { backgroundColor: colores.verde },
  puntoInactivo: { backgroundColor: colores.naranja },
  textoEstadistica: { color: '#E1ECF8', fontSize: 11 },
  aviso: { alignItems: 'center', backgroundColor: '#FFF7E8', borderColor: '#F4E2BD', borderRadius: 13, borderWidth: 1, flexDirection: 'row', marginBottom: 16, padding: 11 },
  iconoAviso: { backgroundColor: colores.blanco, borderRadius: 10, color: '#A86416', fontSize: 13, fontWeight: '800', height: 21, lineHeight: 21, marginRight: 9, textAlign: 'center', width: 21 },
  textoAviso: { color: '#805723', flex: 1, fontSize: 10, lineHeight: 15 },
  busqueda: { alignItems: 'center', backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 14, borderWidth: 1, flexDirection: 'row', height: 46, marginBottom: 15, paddingHorizontal: 12 },
  iconoBusqueda: { color: colores.textoSecundario, fontSize: 23, marginRight: 8 },
  placeholder: { color: colores.textoSecundario, fontSize: 12 },
  etiquetaFiltros: { color: colores.texto, fontSize: 12, fontWeight: '700', marginBottom: 8 },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 20 },
  filtro: { backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 16, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 8 },
  filtroActivo: { backgroundColor: colores.azulClaro, borderColor: colores.azul },
  textoFiltro: { color: colores.textoSecundario, fontSize: 10, fontWeight: '600' },
  textoFiltroActivo: { color: colores.azulOscuro, fontWeight: '700' },
  encabezadoLista: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 11 },
  tituloLista: { color: colores.texto, fontSize: 17, fontWeight: '800' },
  subtituloLista: { color: colores.textoSecundario, fontSize: 10, marginTop: 3 },
  botonAgregar: { alignItems: 'center', backgroundColor: colores.azul, borderRadius: 12, flexDirection: 'row', minHeight: 39, paddingHorizontal: 11 },
  mas: { color: colores.blanco, fontSize: 19, marginRight: 5 },
  textoAgregar: { color: colores.blanco, fontSize: 11, fontWeight: '700' },
  tarjetaUsuario: { backgroundColor: colores.blanco, borderColor: colores.borde, borderRadius: 16, borderWidth: 1, marginBottom: 9, padding: 12 },
  filaUsuario: { alignItems: 'center', flexDirection: 'row' },
  avatar: { alignItems: 'center', backgroundColor: colores.azulClaro, borderRadius: 22, height: 43, justifyContent: 'center', marginRight: 10, width: 43 },
  iniciales: { color: colores.azulOscuro, fontSize: 12, fontWeight: '800' },
  detalleUsuario: { flex: 1, paddingRight: 6 },
  nombreUsuario: { color: colores.texto, fontSize: 12, fontWeight: '800' },
  correoUsuario: { color: colores.textoSecundario, fontSize: 10, marginTop: 4 },
  menuUsuario: { color: colores.textoSecundario, fontSize: 17, fontWeight: '800', letterSpacing: 1 },
  pieUsuario: { alignItems: 'center', borderTopColor: colores.borde, borderTopWidth: 1, flexDirection: 'row', justifyContent: 'space-between', marginTop: 11, paddingTop: 9 },
  rol: { backgroundColor: colores.azulClaro, borderRadius: 12, paddingHorizontal: 9, paddingVertical: 5 },
  textoRol: { color: colores.azulOscuro, fontSize: 10, fontWeight: '700' },
  estado: { alignItems: 'center', borderRadius: 12, flexDirection: 'row', paddingHorizontal: 9, paddingVertical: 5 },
  estadoActivo: { backgroundColor: '#E5F5EE' },
  estadoInactivo: { backgroundColor: '#FFF2DE' },
  puntoEstado: { borderRadius: 4, height: 6, marginRight: 5, width: 6 },
  textoEstado: { fontSize: 10, fontWeight: '700' },
  textoActivo: { color: '#287A56' },
  textoInactivo: { color: '#A86416' },
  nota: { backgroundColor: colores.azulClaro, borderRadius: 12, marginTop: 2, padding: 11 },
  textoNota: { color: colores.azulOscuro, fontSize: 10, lineHeight: 15 },
});
