import { useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colores from './plantillas/colores';
import { useAutenticacion } from './inicio-de-sesion/AutenticacionContext';

const opcionesMenu = [
  { titulo: 'Perfil', ruta: 'Perfil' },
  { titulo: 'Metas académicas', ruta: 'MetasAcademicas' },
  { titulo: 'Calificaciones e historial académico', ruta: 'CalificacionesAcademico' },
  { titulo: 'Material de estudio', ruta: 'MaterialEstudio' },
  { titulo: 'Administración académica', ruta: 'AdministracionAcademica' },
];

export default function BarraInicio({ mostrarSaludo = false }) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { usuarioActual } = useAutenticacion();
  const [menuVisible, setMenuVisible] = useState(false);
  const iniciales = (usuarioActual?.nombre || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('');

  const seleccionarOpcion = (opcion) => {
    setMenuVisible(false);
    if (opcion.ruta) {
      navigation.navigate(opcion.ruta);
      return;
    }

    Alert.alert(
      opcion.accion || opcion.titulo,
      'Esta opción estará disponible cuando se conecten los servicios correspondientes.',
    );
  };

  return (
    <View
      style={[
        styles.barra,
        mostrarSaludo
          ? { minHeight: 60 + insets.top, paddingTop: insets.top + 8, paddingBottom: 12 }
          : { height: 60 + insets.top, paddingTop: insets.top },
      ]}
    >
      {mostrarSaludo ? (
        <View style={styles.saludo}>
          <Text style={styles.tituloSaludo}>¡Hola, {usuarioActual?.nombre || ''}!</Text>
        </View>
      ) : (
        <View style={styles.espaciador} />
      )}
      <View style={styles.notificaciones}>
        <Text style={styles.iconoNotificacion}>🔔</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Abrir menú del estudiante"
        accessibilityState={{ expanded: menuVisible }}
        onPress={() => setMenuVisible(true)}
        style={styles.botonPerfil}
      >
        <View style={styles.avatar}>
          <Text style={styles.iniciales}>{iniciales}</Text>
        </View>
        <Text style={styles.flecha}>⌄</Text>
      </Pressable>

      <Modal
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
        statusBarTranslucent
        transparent
        visible={menuVisible}
      >
        <View style={[styles.capaMenu, { paddingTop: insets.top + 60 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar menú"
            onPress={() => setMenuVisible(false)}
            style={styles.fondoMenu}
          />
          <View style={styles.menu}>
            <View style={styles.encabezadoMenu}>
              <Text style={styles.nombreEstudiante}>
                {(usuarioActual?.nombre || '').toUpperCase()}
              </Text>
              <Text style={styles.carreraEstudiante}>
                {usuarioActual?.estudiante?.carrera?.nombre || 'Carrera no asignada'}
              </Text>
            </View>
            <View style={styles.opciones}>
              {opcionesMenu.map((opcion) => (
                <Pressable
                  accessibilityRole="button"
                  key={opcion.titulo}
                  onPress={() => seleccionarOpcion(opcion)}
                  style={styles.opcion}
                >
                  <Text style={styles.textoOpcion}>{opcion.titulo}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  barra: {
    alignItems: 'center',
    backgroundColor: colores.azul,
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  saludo: {
    flex: 1,
    marginRight: 8,
  },
  tituloSaludo: {
    color: colores.blanco,
    flexShrink: 1,
    fontSize: 17,
    fontWeight: '800',
  },
  espaciador: {
    flex: 1,
  },
  notificaciones: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    marginRight: 14,
    width: 34,
  },
  iconoNotificacion: {
    color: colores.blanco,
    fontSize: 22,
  },
  botonPerfil: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colores.azulClaro,
    borderColor: '#FFFFFFAA',
    borderRadius: 22,
    borderWidth: 2,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  iniciales: {
    color: colores.azulOscuro,
    fontSize: 13,
    fontWeight: '800',
  },
  flecha: {
    color: colores.blanco,
    fontSize: 22,
    fontWeight: '700',
    marginTop: -7,
  },
  capaMenu: {
    alignItems: 'flex-end',
    flex: 1,
    paddingHorizontal: 16,
  },
  fondoMenu: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  menu: {
    backgroundColor: colores.blanco,
    borderRadius: 5,
    elevation: 10,
    maxWidth: 420,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 9,
    width: '82%',
  },
  encabezadoMenu: {
    backgroundColor: colores.azul,
    minHeight: 100,
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  nombreEstudiante: {
    color: colores.blanco,
    fontSize: 17,
    fontWeight: '800',
  },
  carreraEstudiante: {
    color: colores.blanco,
    fontSize: 12,
    fontWeight: '500',
    marginTop: 6,
  },
  opciones: {
    paddingVertical: 7,
  },
  opcion: {
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  textoOpcion: {
    color: '#252525',
    fontSize: 16,
    fontWeight: '400',
  },
});
