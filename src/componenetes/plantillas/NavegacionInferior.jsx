import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colores from './colores';

const opciones = [
  { icono: '⌂', etiqueta: 'Inicio', ruta: 'Inicio' },
  { icono: '▦', etiqueta: 'Pensum', ruta: 'MatriculaPensum' },
  { icono: '◷', etiqueta: 'Actividades', ruta: 'HorariosActividades' },
  { icono: '◷', etiqueta: 'Agenda', ruta: 'Calendario' },
  { icono: '○', etiqueta: 'Perfil', ruta: 'Perfil' },
];

export default function NavegacionInferior() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();

  return (
    <View style={[styles.barra, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {opciones.map((opcion) => {
        const activo = opcion.ruta === route.name;
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: activo, disabled: !opcion.ruta }}
            disabled={!opcion.ruta}
            key={opcion.etiqueta}
            onPress={() => navigation.navigate(opcion.ruta)}
            style={styles.opcion}
          >
            <View style={[styles.icono, activo && styles.iconoActivo]}>
              <Text style={[styles.simbolo, activo && styles.simboloActivo]}>
                {opcion.icono}
              </Text>
            </View>
            <Text style={[styles.etiqueta, activo && styles.etiquetaActiva]}>
              {opcion.etiqueta}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  barra: {
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderTopColor: colores.borde,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    paddingTop: 9,
  },
  opcion: {
    alignItems: 'center',
    flex: 1,
  },
  icono: {
    alignItems: 'center',
    borderRadius: 13,
    height: 30,
    justifyContent: 'center',
    width: 38,
  },
  iconoActivo: {
    backgroundColor: colores.azulClaro,
  },
  simbolo: {
    color: colores.textoSecundario,
    fontSize: 20,
    fontWeight: '600',
  },
  simboloActivo: {
    color: colores.azul,
  },
  etiqueta: {
    color: colores.textoSecundario,
    fontSize: 10,
    marginTop: 3,
  },
  etiquetaActiva: {
    color: colores.azul,
    fontWeight: '700',
  },
});
