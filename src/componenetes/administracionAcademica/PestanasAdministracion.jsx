import { Pressable, StyleSheet, Text, View } from 'react-native';
import colores from '../plantillas/colores';

export default function PestanasAdministracion({ secciones, activa, onSeleccionar }) {
  return (
    <View style={styles.pestanas}>
      {secciones.map((seccion) => {
        const seleccionada = seccion === activa;
        return (
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: seleccionada }}
            key={seccion}
            onPress={() => onSeleccionar(seccion)}
            style={[styles.pestana, seleccionada && styles.pestanaActiva]}
          >
            <Text style={[styles.texto, seleccionada && styles.textoActivo]}>
              {seccion}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  pestanas: {
    backgroundColor: '#E8EEF6',
    borderRadius: 14,
    flexDirection: 'row',
    marginBottom: 16,
    padding: 4,
  },
  pestana: {
    alignItems: 'center',
    borderRadius: 11,
    flex: 1,
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: 4,
  },
  pestanaActiva: {
    backgroundColor: colores.blanco,
    elevation: 2,
    shadowColor: colores.azulOscuro,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  texto: {
    color: colores.textoSecundario,
    fontSize: 12,
    fontWeight: '600',
  },
  textoActivo: {
    color: colores.azulOscuro,
    fontWeight: '700',
  },
});
