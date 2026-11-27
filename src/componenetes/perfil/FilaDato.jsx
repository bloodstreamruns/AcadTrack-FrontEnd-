import { StyleSheet, Text, View } from 'react-native';
import colores from '../plantillas/colores';

export default function FilaDato({ etiqueta, valor, ultimo = false }) {
  return (
    <View style={[styles.fila, !ultimo && styles.conBorde]}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <Text selectable style={styles.valor}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: {
    paddingVertical: 13,
  },
  conBorde: {
    borderBottomColor: colores.borde,
    borderBottomWidth: 1,
  },
  etiqueta: {
    color: colores.textoSecundario,
    fontSize: 12,
    marginBottom: 5,
  },
  valor: {
    color: colores.texto,
    fontSize: 14,
    fontWeight: '600',
  },
});
