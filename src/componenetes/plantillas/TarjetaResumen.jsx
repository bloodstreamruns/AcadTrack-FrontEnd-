import { StyleSheet, Text, View } from 'react-native';
import colores from './colores';

export default function TarjetaResumen({ icono, etiqueta, valor, detalle, tono }) {
  return (
    <View style={styles.tarjeta}>
      <View style={[styles.icono, { backgroundColor: tono || colores.azulClaro }]}>
        <Text style={styles.simbolo}>{icono}</Text>
      </View>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <Text style={styles.valor}>{valor}</Text>
      <Text style={styles.detalle}>{detalle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 18,
    borderWidth: 1,
    flex: 1,
    minHeight: 132,
    padding: 14,
  },
  icono: {
    alignItems: 'center',
    borderRadius: 12,
    height: 34,
    justifyContent: 'center',
    marginBottom: 12,
    width: 34,
  },
  simbolo: {
    color: colores.azulOscuro,
    fontSize: 17,
    fontWeight: '700',
  },
  etiqueta: {
    color: colores.textoSecundario,
    fontSize: 12,
    fontWeight: '600',
  },
  valor: {
    color: colores.texto,
    fontSize: 21,
    fontWeight: '800',
    marginTop: 3,
  },
  detalle: {
    color: colores.textoSecundario,
    fontSize: 11,
    marginTop: 3,
  },
});
