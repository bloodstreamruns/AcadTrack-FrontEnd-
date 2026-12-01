import { Pressable, StyleSheet, Text, View } from 'react-native';
import colores from '../plantillas/colores';

const iconosPorSeccion = {
  Carreras: '⌂',
  Asignaturas: '▤',
  Periodos: '◷',
};

export default function TarjetaRegistro({ seccion, registro, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.tarjeta}
    >
      <View style={styles.icono}>
        <Text style={styles.simbolo}>{iconosPorSeccion[seccion]}</Text>
      </View>
      <View style={styles.contenido}>
        <Text style={styles.codigo}>{registro.codigo}</Text>
        <Text numberOfLines={2} style={styles.nombre}>{registro.nombre}</Text>
        <Text style={styles.resumen}>{registro.resumen}</Text>
      </View>
      {typeof registro.activo === 'boolean' ? (
        <View
          style={[
            styles.estadoActivo,
            !registro.activo && styles.estadoInactivo,
          ]}
        >
          <Text
            style={[
              styles.textoEstado,
              !registro.activo && styles.textoEstadoInactivo,
            ]}
          >
            {registro.activo ? 'Activo' : 'Inactivo'}
          </Text>
        </View>
      ) : (
        <Text style={styles.flecha}>›</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 17,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 10,
    minHeight: 88,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  icono: {
    alignItems: 'center',
    backgroundColor: colores.azulClaro,
    borderRadius: 13,
    height: 43,
    justifyContent: 'center',
    marginRight: 12,
    width: 43,
  },
  simbolo: {
    color: colores.azul,
    fontSize: 19,
    fontWeight: '700',
  },
  contenido: {
    flex: 1,
  },
  codigo: {
    color: colores.azul,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  nombre: {
    color: colores.texto,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 3,
  },
  resumen: {
    color: colores.textoSecundario,
    fontSize: 11,
    marginTop: 4,
  },
  flecha: {
    color: colores.textoSecundario,
    fontSize: 24,
    marginLeft: 8,
  },
  estadoActivo: {
    backgroundColor: '#E5F5EE',
    borderRadius: 12,
    marginLeft: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  textoEstado: {
    color: '#287A56',
    fontSize: 10,
    fontWeight: '700',
  },
  estadoInactivo: {
    backgroundColor: '#FFF2DE',
  },
  textoEstadoInactivo: {
    color: '#A86416',
  },
});
