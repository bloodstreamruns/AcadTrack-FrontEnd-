import { StyleSheet, Text, View } from 'react-native';
import colores from '../plantillas/colores';

export default function TarjetaSeccion({ icono, titulo, children }) {
  return (
    <View style={styles.tarjeta}>
      <View style={styles.encabezado}>
        <View style={styles.icono}>
          <Text style={styles.simbolo}>{icono}</Text>
        </View>
        <Text style={styles.titulo}>{titulo}</Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 15,
    paddingHorizontal: 16,
    paddingTop: 15,
  },
  encabezado: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 2,
  },
  icono: {
    alignItems: 'center',
    backgroundColor: colores.azulClaro,
    borderRadius: 11,
    height: 34,
    justifyContent: 'center',
    marginRight: 10,
    width: 34,
  },
  simbolo: {
    color: colores.azul,
    fontSize: 16,
    fontWeight: '700',
  },
  titulo: {
    color: colores.texto,
    fontSize: 15,
    fontWeight: '700',
  },
});
