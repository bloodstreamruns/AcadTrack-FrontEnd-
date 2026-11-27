import { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ModalRegistro from '../componenetes/administracionAcademica/ModalRegistro';
import PestanasAdministracion from '../componenetes/administracionAcademica/PestanasAdministracion';
import TarjetaRegistro from '../componenetes/administracionAcademica/TarjetaRegistro';
import {
  registrosPorSeccion,
  seccionesAdministracion,
} from '../componenetes/administracionAcademica/datosAdministracionAcademica';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import colores from '../componenetes/plantillas/colores';

export default function AdministracionAcademica() {
  const [seccionActiva, setSeccionActiva] = useState('Carreras');
  const [busqueda, setBusqueda] = useState('');
  const [registroSeleccionado, setRegistroSeleccionado] = useState(null);

  const registrosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase();
    const registros = registrosPorSeccion[seccionActiva];

    if (!termino) {
      return registros;
    }

    return registros.filter((registro) =>
      [
        registro.codigo,
        registro.nombre,
        registro.resumen,
        ...registro.campos.map((campo) => campo.valor),
      ]
        .join(' ')
        .toLocaleLowerCase()
        .includes(termino),
    );
  }, [busqueda, seccionActiva]);

  const avisarIntegracionPendiente = (accion) => {
    Alert.alert(
      accion,
      'Esta acción estará disponible cuando se conecte la API y se validen los permisos.',
    );
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.contenido}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.encabezado}>
          <Text style={styles.marca}>HOMEROOM</Text>
          <Text style={styles.titulo}>Administración académica</Text>
          <Text style={styles.subtitulo}>
            Consulta carreras, asignaturas y periodos.
          </Text>
        </View>

        <PestanasAdministracion
          activa={seccionActiva}
          onSeleccionar={(seccion) => {
            setSeccionActiva(seccion);
            setBusqueda('');
          }}
          secciones={seccionesAdministracion}
        />

        <View style={styles.filaAcciones}>
          <View style={styles.busqueda}>
            <Text style={styles.iconoBusqueda}>⌕</Text>
            <TextInput
              accessibilityLabel={`Buscar ${seccionActiva.toLowerCase()}`}
              onChangeText={setBusqueda}
              placeholder={`Buscar ${seccionActiva.toLowerCase()}...`}
              placeholderTextColor={colores.textoSecundario}
              returnKeyType="search"
              style={styles.entradaBusqueda}
              value={busqueda}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => avisarIntegracionPendiente('Agregar registro')}
            style={styles.botonAgregar}
          >
            <Text style={styles.mas}>+</Text>
            <Text style={styles.textoAgregar}>Agregar</Text>
          </Pressable>
        </View>

        <View style={styles.encabezadoLista}>
          <Text style={styles.tituloLista}>{seccionActiva}</Text>
          <Text style={styles.total}>{registrosFiltrados.length} registros</Text>
        </View>

        {registrosFiltrados.length > 0 ? (
          registrosFiltrados.map((registro) => (
            <TarjetaRegistro
              key={registro.codigo}
              onPress={() => setRegistroSeleccionado(registro)}
              registro={registro}
              seccion={seccionActiva}
            />
          ))
        ) : (
          <View style={styles.vacio}>
            <Text style={styles.iconoVacio}>⌕</Text>
            <Text style={styles.textoVacio}>No encontramos registros</Text>
            <Text style={styles.detalleVacio}>Prueba con otro término de búsqueda.</Text>
          </View>
        )}

        <View style={styles.nota}>
          <Text style={styles.notaTexto}>
            Información de muestra. Los cambios dependen de la API y de los permisos de la cuenta.
          </Text>
        </View>
      </ScrollView>

      <NavegacionInferior />

      <ModalRegistro
        onClose={() => setRegistroSeleccionado(null)}
        onEditar={() => avisarIntegracionPendiente('Editar registro')}
        onEliminar={() => avisarIntegracionPendiente('Eliminar registro')}
        registro={registroSeleccionado}
        seccion={seccionActiva}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colores.fondo,
    flex: 1,
  },
  contenido: {
    paddingBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  encabezado: {
    marginBottom: 20,
  },
  marca: {
    color: colores.azul,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  titulo: {
    color: colores.texto,
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitulo: {
    color: colores.textoSecundario,
    fontSize: 13,
    marginTop: 5,
  },
  filaAcciones: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 9,
    marginBottom: 21,
  },
  busqueda: {
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    height: 46,
    paddingHorizontal: 12,
  },
  iconoBusqueda: {
    color: colores.textoSecundario,
    fontSize: 24,
    marginRight: 8,
  },
  entradaBusqueda: {
    color: colores.texto,
    flex: 1,
    fontSize: 13,
    paddingVertical: 8,
  },
  botonAgregar: {
    alignItems: 'center',
    backgroundColor: colores.azul,
    borderRadius: 14,
    flexDirection: 'row',
    height: 46,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  mas: {
    color: colores.blanco,
    fontSize: 21,
    fontWeight: '500',
    marginRight: 5,
  },
  textoAgregar: {
    color: colores.blanco,
    fontSize: 12,
    fontWeight: '700',
  },
  encabezadoLista: {
    alignItems: 'baseline',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 11,
  },
  tituloLista: {
    color: colores.texto,
    fontSize: 17,
    fontWeight: '800',
  },
  total: {
    color: colores.textoSecundario,
    fontSize: 11,
  },
  vacio: {
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 17,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  iconoVacio: {
    color: colores.azul,
    fontSize: 28,
  },
  textoVacio: {
    color: colores.texto,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 7,
  },
  detalleVacio: {
    color: colores.textoSecundario,
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  nota: {
    backgroundColor: colores.azulClaro,
    borderRadius: 13,
    marginTop: 10,
    padding: 12,
  },
  notaTexto: {
    color: colores.azulOscuro,
    fontSize: 11,
    lineHeight: 16,
  },
});
