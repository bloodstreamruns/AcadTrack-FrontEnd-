import { StyleSheet, Text, View } from 'react-native';
import colores from './colores';

export default function FilaActividad({ icono, titulo, subtitulo, hora, tono }) {
  return (
    <View style={styles.fila}>
      <View style={[styles.icono, { backgroundColor: tono || colores.azulClaro }]}>
        <Text style={styles.simbolo}>{icono}</Text>
      </View>
      <View style={styles.contenido}>
        <Text numberOfLines={1} style={styles.titulo}>{titulo}</Text>
        <Text numberOfLines={1} style={styles.subtitulo}>{subtitulo}</Text>
      </View>
      <Text style={styles.hora}>{hora}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: 12,
  },
  icono: {
    alignItems: 'center',
    borderRadius: 13,
    height: 40,
    justifyContent: 'center',
    marginRight: 11,
    width: 40,
  },
  simbolo: {
    color: colores.azulOscuro,
    fontSize: 17,
    fontWeight: '700',
  },
  contenido: {
    flex: 1,
  },
  titulo: {
    color: colores.texto,
    fontSize: 13,
    fontWeight: '700',
  },
  subtitulo: {
    color: colores.textoSecundario,
    fontSize: 11,
    marginTop: 4,
  },
  hora: {
    color: colores.textoSecundario,
    fontSize: 11,
    marginLeft: 8,
  },
});
