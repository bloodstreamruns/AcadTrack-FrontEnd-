import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import colores from '../plantillas/colores';

const iconosPorSeccion = {
  Carreras: '⌂',
  Asignaturas: '▤',
  Periodos: '◷',
};

export default function ModalRegistro({
  seccion,
  registro,
  onClose,
  onEditar,
  onEliminar,
}) {
  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      transparent
      visible={Boolean(registro)}
    >
      <View style={styles.fondo}>
        <View style={styles.modal}>
          <View style={styles.encabezado}>
            <View style={styles.icono}>
              <Text style={styles.simbolo}>{iconosPorSeccion[seccion]}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar detalles"
              onPress={onClose}
              style={styles.botonCerrar}
            >
              <Text style={styles.cerrar}>×</Text>
            </Pressable>
          </View>
          <Text style={styles.codigo}>{registro?.codigo}</Text>
          <Text style={styles.titulo}>{registro?.nombre}</Text>
          <ScrollView style={styles.detalles}>
            {registro?.campos.map((campo) => (
              <View key={campo.etiqueta} style={styles.filaDetalle}>
                <Text style={styles.etiqueta}>{campo.etiqueta}</Text>
                <Text style={styles.valor}>{campo.valor}</Text>
              </View>
            ))}
          </ScrollView>
          <View style={styles.acciones}>
            <Pressable
              accessibilityRole="button"
              onPress={onEditar}
              style={styles.botonEditar}
            >
              <Text style={styles.textoEditar}>Editar</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onEliminar}
              style={styles.botonEliminar}
            >
              <Text style={styles.textoEliminar}>Eliminar</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: {
    alignItems: 'center',
    backgroundColor: '#10243B88',
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: colores.blanco,
    borderRadius: 22,
    maxHeight: '85%',
    padding: 20,
    width: '100%',
  },
  encabezado: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  icono: {
    alignItems: 'center',
    backgroundColor: colores.azulClaro,
    borderRadius: 14,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  simbolo: {
    color: colores.azul,
    fontSize: 19,
    fontWeight: '700',
  },
  botonCerrar: {
    alignItems: 'center',
    backgroundColor: colores.fondo,
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  cerrar: {
    color: colores.textoSecundario,
    fontSize: 22,
    lineHeight: 25,
  },
  codigo: {
    color: colores.azul,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  titulo: {
    color: colores.texto,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 4,
  },
  detalles: {
    marginTop: 12,
  },
  filaDetalle: {
    borderBottomColor: colores.borde,
    borderBottomWidth: 1,
    paddingVertical: 11,
  },
  etiqueta: {
    color: colores.textoSecundario,
    fontSize: 11,
  },
  valor: {
    color: colores.texto,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
    marginTop: 4,
  },
  acciones: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  botonEditar: {
    alignItems: 'center',
    backgroundColor: colores.azul,
    borderRadius: 12,
    flex: 1,
    paddingVertical: 12,
  },
  textoEditar: {
    color: colores.blanco,
    fontSize: 13,
    fontWeight: '700',
  },
  botonEliminar: {
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderColor: '#F0D8D8',
    borderRadius: 12,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 12,
  },
  textoEliminar: {
    color: '#B54747',
    fontSize: 13,
    fontWeight: '700',
  },
});
