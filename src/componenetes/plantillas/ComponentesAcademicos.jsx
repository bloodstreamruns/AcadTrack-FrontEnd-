import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import colores from './colores';

export function CampoFormulario({ etiqueta, valor, onChangeText, placeholder, multiline = false, keyboardType = 'default', maxLength }) {
  return (
    <View style={styles.grupoCampo}>
      <Text style={styles.etiquetaCampo}>{etiqueta}</Text>
      <TextInput
        keyboardType={keyboardType}
        maxLength={maxLength}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colores.textoSecundario}
        style={[styles.entrada, multiline && styles.entradaMultilinea]}
        value={valor}
      />
    </View>
  );
}

export function SelectorChips({ opciones, valor, onChange, etiqueta }) {
  return (
    <View style={styles.grupoCampo}>
      {etiqueta ? <Text style={styles.etiquetaCampo}>{etiqueta}</Text> : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {opciones.map((opcion) => {
          const seleccionado = opcion.valor === valor;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: seleccionado }}
              key={opcion.valor}
              onPress={() => onChange(opcion.valor)}
              style={[styles.chip, seleccionado && styles.chipActivo]}
            >
              <Text style={[styles.textoChip, seleccionado && styles.textoChipActivo]}>
                {opcion.etiqueta}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function EtiquetaEstado({ estado, tono }) {
  const configuracion = tono || obtenerTonoEstado(estado);
  return (
    <View style={[styles.etiquetaEstado, { backgroundColor: configuracion.fondo }]}>
      <Text style={[styles.textoEstado, { color: configuracion.texto }]}>{estado}</Text>
    </View>
  );
}

export function BannerDemostracion() {
  return (
    <View style={styles.banner}>
      <Text style={styles.bannerIcono}>i</Text>
      <Text style={styles.bannerTexto}>
        Modo demostración: los cambios se guardan solo en esta sesión. Falta enlazar estas pantallas con las rutas y la autenticación de la API.
      </Text>
    </View>
  );
}

export function BotonAccion({ texto, onPress, secundario = false, deshabilitado = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: deshabilitado }}
      disabled={deshabilitado}
      onPress={onPress}
      style={[
        styles.boton,
        secundario && styles.botonSecundario,
        deshabilitado && styles.botonDeshabilitado,
      ]}
    >
      <Text style={[styles.textoBoton, secundario && styles.textoBotonSecundario]}>{texto}</Text>
    </Pressable>
  );
}

export function ModalFormulario({ visible, titulo, onClose, children }) {
  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible={visible}>
      <View style={styles.fondoModal}>
        <View style={styles.contenedorModal}>
          <View style={styles.encabezadoModal}>
            <Text style={styles.tituloModal}>{titulo}</Text>
            <Pressable accessibilityLabel="Cerrar" accessibilityRole="button" onPress={onClose} hitSlop={10}>
              <Text style={styles.cerrarModal}>×</Text>
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function obtenerTonoEstado(estado) {
  const normalizado = estado?.toLocaleLowerCase();
  if (['aprobada', 'completado', 'cumplida'].includes(normalizado)) {
    return { fondo: '#E5F5EE', texto: '#287A56' };
  }
  if (['reprobada', 'cancelado', 'cancelada'].includes(normalizado)) {
    return { fondo: '#FCE9E9', texto: '#B54747' };
  }
  if (['encurso', 'en curso', 'en progreso'].includes(normalizado)) {
    return { fondo: '#FFF2DE', texto: '#A86416' };
  }
  return { fondo: colores.azulClaro, texto: colores.azulOscuro };
}

export function esFechaISOValida(valor) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return false;
  }
  const fecha = new Date(`${valor}T00:00:00`);
  return !Number.isNaN(fecha.getTime()) && fechaLocal(fecha) === valor;
}

export function esFechaHoraLocalValida(valor) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(valor)) {
    return false;
  }
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) {
    return false;
  }
  const fechaEsperada = `${fechaLocal(fecha)}T${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}`;
  return fechaEsperada === valor;
}

function fechaLocal(fecha) {
  const yyyy = fecha.getFullYear();
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const dd = String(fecha.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

const styles = StyleSheet.create({
  grupoCampo: {
    marginBottom: 15,
  },
  etiquetaCampo: {
    color: colores.texto,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 7,
  },
  entrada: {
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 12,
    borderWidth: 1,
    color: colores.texto,
    fontSize: 14,
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  entradaMultilinea: {
    minHeight: 82,
    textAlignVertical: 'top',
  },
  chips: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  chipActivo: {
    backgroundColor: colores.azulClaro,
    borderColor: colores.azul,
  },
  textoChip: {
    color: colores.textoSecundario,
    fontSize: 12,
    fontWeight: '600',
  },
  textoChipActivo: {
    color: colores.azulOscuro,
  },
  etiquetaEstado: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  textoEstado: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  banner: {
    alignItems: 'center',
    backgroundColor: '#FFF7E8',
    borderColor: '#F4E2BD',
    borderRadius: 13,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 17,
    padding: 11,
  },
  bannerIcono: {
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderRadius: 10,
    color: '#A86416',
    fontSize: 13,
    fontWeight: '800',
    height: 21,
    lineHeight: 21,
    marginRight: 9,
    textAlign: 'center',
    width: 21,
  },
  bannerTexto: {
    color: '#805723',
    flex: 1,
    fontSize: 10,
    lineHeight: 15,
  },
  boton: {
    alignItems: 'center',
    backgroundColor: colores.azul,
    borderRadius: 13,
    justifyContent: 'center',
    minHeight: 46,
    paddingHorizontal: 15,
  },
  botonSecundario: {
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderWidth: 1,
  },
  botonDeshabilitado: {
    opacity: 0.45,
  },
  textoBoton: {
    color: colores.blanco,
    fontSize: 13,
    fontWeight: '700',
  },
  textoBotonSecundario: {
    color: colores.azulOscuro,
  },
  fondoModal: {
    backgroundColor: '#172B4366',
    flex: 1,
    justifyContent: 'flex-end',
  },
  contenedorModal: {
    backgroundColor: colores.fondo,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 28,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  encabezadoModal: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 17,
  },
  tituloModal: {
    color: colores.texto,
    fontSize: 19,
    fontWeight: '800',
  },
  cerrarModal: {
    color: colores.textoSecundario,
    fontSize: 28,
    lineHeight: 31,
  },
});
