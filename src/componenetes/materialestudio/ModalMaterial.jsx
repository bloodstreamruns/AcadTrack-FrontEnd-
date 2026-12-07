import React, { useState, useEffect } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import {
  TIPOS_DOCUMENTO_PERMITIDOS,
  TAMANO_MAXIMO_MB,
} from './datosMaterialEstudio';
import { esFechaISOValida } from '../plantillas/ComponentesAcademicos';

export default function ModalMaterial({
  visible,
  alCerrar,
  alGuardar,
  materialConsulta,
  asignaturas = [],
}) {
  const [categoria, setCategoria] = useState('apunte'); // 'apunte' | 'archivo'
  const [asignaturaId, setAsignaturaId] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Campos de Apuntes
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [fecha, setFecha] = useState('');

  // Campos de Archivos
  const [nombreDoc, setNombreDoc] = useState('');
  const [tipoDocumento, setTipoDocumento] = useState('');
  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null);

  useEffect(() => {
    if (!materialConsulta && visible) {
      setCategoria('apunte');
      setAsignaturaId('');
      setTitulo('');
      setContenido('');
      setFecha('');
      setNombreDoc('');
      setTipoDocumento('');
      setArchivoSeleccionado(null);
    }
  }, [visible, materialConsulta]);

  const seleccionarArchivo = async () => {
    try {
      const resultado = await DocumentPicker.getDocumentAsync({
        type: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.ms-powerpoint',
          'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        ],
        copyToCacheDirectory: Platform.OS !== 'android',
        multiple: false,
      });

      if (resultado.canceled) {
        return;
      }

      const archivo = resultado.assets[0];
      const extension = archivo.name.toLowerCase().split('.').pop();
      const tiposPorExtension = {
        pdf: 'PDF',
        doc: 'Word',
        docx: 'Word',
        ppt: 'PowerPoint',
        pptx: 'PowerPoint',
      };
      const tipo = tiposPorExtension[extension];

      if (!tipo) {
        Alert.alert(
          'Formato no compatible',
          'Selecciona un archivo PDF, Word o PowerPoint.',
        );
        return;
      }

      let tamanoArchivo = archivo.size;
      if (!Number.isFinite(tamanoArchivo)) {
        const informacion = await FileSystem.getInfoAsync(archivo.uri);
        tamanoArchivo = informacion.exists ? informacion.size : NaN;
      }

      if (!Number.isFinite(tamanoArchivo) || tamanoArchivo <= 0) {
        Alert.alert(
          'No se pudo validar el archivo',
          'No pudimos verificar el tamaño. Selecciona otro archivo.',
        );
        return;
      }

      if (tamanoArchivo > TAMANO_MAXIMO_MB * 1024 * 1024) {
        Alert.alert(
          'Archivo demasiado grande',
          `El tamaño máximo permitido es ${TAMANO_MAXIMO_MB} MB.`,
        );
        return;
      }

      setArchivoSeleccionado({ ...archivo, size: tamanoArchivo });
      setTipoDocumento(tipo);
    } catch (error) {
      Alert.alert(
        'Error al seleccionar archivo',
        error instanceof Error
          ? error.message
          : 'No se pudo abrir el explorador de archivos.',
      );
    }
  };

  // Modo solo lectura cuando se presiona "Consultar"
  if (materialConsulta) {
    const esApunte = materialConsulta.categoria === 'apunte';
    return (
      <Modal visible={visible} animationType="fade" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.fondoModal}
        >
          <View style={styles.contenedorModal}>
            <Text style={styles.tituloModal}>
              {esApunte ? materialConsulta.titulo : materialConsulta.nombre}
            </Text>
            <Text style={styles.metaConsulta}>
              Asignatura: {materialConsulta.asignaturaNombre} | Fecha: {materialConsulta.fecha}
            </Text>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              style={{ marginVertical: 12 }}
            >
              {esApunte ? (
                <Text style={styles.cuerpoConsulta}>{materialConsulta.contenido}</Text>
              ) : (
                <View>
                  <Text style={styles.cuerpoConsulta}>
                    Tipo de documento: {materialConsulta.tipoDocumento}
                  </Text>
                  <Text style={styles.cuerpoConsulta}>
                    Archivo: {materialConsulta.nombreArchivo}
                  </Text>
                  <Text style={styles.cuerpoConsulta}>
                    Tamaño: {materialConsulta.tamanoMB} MB
                  </Text>
                </View>
              )}
            </ScrollView>

            <TouchableOpacity style={styles.btnGuardar} onPress={alCerrar}>
              <Text style={styles.textoGuardar}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    );
  }

  const validarYGuardar = async () => {
    // Validación: Asignatura existente
    const asignaturaObj = asignaturas.find((a) => String(a.id) === String(asignaturaId));
    if (!asignaturaObj) {
      Alert.alert('Validación', 'Debes seleccionar una asignatura existente.');
      return;
    }

    if (categoria === 'apunte') {
      const tituloLimpio = titulo.trim();
      // Validación: Título de apuntes entre 3 y 150 caracteres
      if (tituloLimpio.length < 3 || tituloLimpio.length > 150) {
        Alert.alert(
          'Validación',
          'El título del apunte debe tener entre 3 y 150 caracteres.'
        );
        return;
      }

      // Validación: Contenido obligatorio
      if (!contenido.trim()) {
        Alert.alert('Validación', 'El contenido del apunte es obligatorio.');
        return;
      }
      if (!esFechaISOValida(fecha.trim())) {
        Alert.alert('Validación', 'Ingresa una fecha válida con el formato AAAA-MM-DD.');
        return;
      }

      try {
        setGuardando(true);
        await alGuardar({
          categoria: 'apunte',
          titulo: tituloLimpio,
          contenido: contenido.trim(),
          fecha: fecha.trim(),
          asignaturaId: Number(asignaturaObj.id),
          asignaturaNombre: asignaturaObj.nombre,
        });
        alCerrar();
      } catch (error) {
        Alert.alert('No se pudo guardar', obtenerMensajeError(error));
      } finally {
        setGuardando(false);
      }
    } else {
      // Validaciones de Archivos
      if (!nombreDoc.trim() || !archivoSeleccionado) {
        Alert.alert('Validación', 'Ingresa el nombre y selecciona un archivo.');
        return;
      }

      // Validación: Tipo de documento seleccionado correctamente (PDF, Word o PowerPoint)
      if (!TIPOS_DOCUMENTO_PERMITIDOS.includes(tipoDocumento)) {
        Alert.alert(
          'Validación',
          'Selecciona un tipo de documento válido: PDF, Word o PowerPoint.'
        );
        return;
      }

      try {
        setGuardando(true);
        await alGuardar({
          categoria: 'archivo',
          nombre: nombreDoc.trim(),
          tipoDocumento,
          archivo: archivoSeleccionado,
          uri: archivoSeleccionado.uri,
          mimeType: archivoSeleccionado.mimeType,
          tamanoMB: Number(
            (archivoSeleccionado.size / (1024 * 1024)).toFixed(2),
          ),
          fecha: new Date().toISOString().split('T')[0],
          asignaturaId: Number(asignaturaObj.id),
          asignaturaNombre: asignaturaObj.nombre,
        });
        alCerrar();
      } catch (error) {
        Alert.alert('No se pudo guardar', obtenerMensajeError(error));
      } finally {
        setGuardando(false);
      }
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.fondoModal}
      >
        <View style={styles.contenedorModal}>
          <Text style={styles.tituloModal}>Nuevo Material de Estudio</Text>

          {/* Selector Apunte vs Archivo */}
          <View style={styles.selectorCategoria}>
            <TouchableOpacity
              style={[
                styles.btnCat,
                categoria === 'apunte' && styles.btnCatActivo,
              ]}
              onPress={() => setCategoria('apunte')}
            >
              <Text
                style={[
                  styles.textoCat,
                  categoria === 'apunte' && styles.textoCatActivo,
                ]}
              >
                Crear Apunte
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.btnCat,
                categoria === 'archivo' && styles.btnCatActivo,
              ]}
              onPress={() => setCategoria('archivo')}
            >
              <Text
                style={[
                  styles.textoCat,
                  categoria === 'archivo' && styles.textoCatActivo,
                ]}
              >
                Subir Archivo
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.etiqueta}>Asignatura *</Text>
            <View style={styles.grupoChips}>
              {asignaturas.map((asig) => (
                <TouchableOpacity
                  key={asig.id}
                  style={[
                    styles.chip,
                    String(asignaturaId) === String(asig.id) && styles.chipActivo,
                  ]}
                  onPress={() => setAsignaturaId(String(asig.id))}
                >
                  <Text
                    style={[
                      styles.textoChip,
                      String(asignaturaId) === String(asig.id) && styles.textoChipActivo,
                    ]}
                  >
                    {asig.nombre}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {categoria === 'apunte' ? (
              <>
                <Text style={styles.etiqueta}>Título (3 a 150 caracteres) *</Text>
                <TextInput
                  style={styles.input}
                  value={titulo}
                  onChangeText={setTitulo}
                  placeholder="Título del apunte"
                />

                <Text style={styles.etiqueta}>Contenido *</Text>
                <TextInput
                  style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
                  value={contenido}
                  onChangeText={setContenido}
                  multiline
                  placeholder="Escribe tus apuntes aquí..."
                />

                <Text style={styles.etiqueta}>Fecha (AAAA-MM-DD) *</Text>
                <TextInput
                  style={styles.input}
                  value={fecha}
                  onChangeText={setFecha}
                  placeholder="AAAA-MM-DD"
                />
              </>
            ) : (
              <>
                <Text style={styles.etiqueta}>Nombre del documento *</Text>
                <TextInput
                  style={styles.input}
                  value={nombreDoc}
                  onChangeText={setNombreDoc}
                  placeholder="Ej. Guía de estudio Unidad 2"
                />

                <Text style={styles.etiqueta}>Archivo (PDF, Word o PowerPoint) *</Text>
                <TouchableOpacity
                  accessibilityRole="button"
                  style={styles.botonArchivo}
                  onPress={seleccionarArchivo}
                >
                  <Text style={styles.textoBotonArchivo}>
                    {archivoSeleccionado ? 'Cambiar archivo' : 'Elegir archivo del teléfono'}
                  </Text>
                </TouchableOpacity>
                {archivoSeleccionado ? (
                  <View style={styles.detalleArchivo}>
                    <Text style={styles.nombreArchivo}>
                      {archivoSeleccionado.name}
                    </Text>
                    <Text style={styles.metaArchivo}>
                      {tipoDocumento} ·{' '}
                      {(archivoSeleccionado.size / (1024 * 1024)).toFixed(2)} MB
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.ayudaArchivo}>
                    Tamaño máximo: {TAMANO_MAXIMO_MB} MB.
                  </Text>
                )}
              </>
            )}
          </ScrollView>

          <View style={styles.botonesPie}>
            <TouchableOpacity style={styles.btnCancelar} onPress={alCerrar}>
              <Text style={styles.textoCancelar}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity disabled={guardando} style={styles.btnGuardar} onPress={validarYGuardar}>
              <Text style={styles.textoGuardar}>{guardando ? 'Guardando...' : 'Guardar'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function obtenerMensajeError(error) {
  const errores = error?.response?.data?.errores
    ?.map((item) => item.msg)
    .filter(Boolean)
    .join('\n');
  return errores
    || error?.response?.data?.mensaje
    || error?.response?.data?.error
    || error?.message
    || 'Ocurrió un error inesperado.';
}

const styles = StyleSheet.create({
  fondoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  contenedorModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    maxHeight: '90%',
  },
  tituloModal: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
  },
  metaConsulta: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '600',
  },
  cuerpoConsulta: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 8,
  },
  selectorCategoria: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 4,
    marginBottom: 10,
  },
  btnCat: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  btnCatActivo: {
    backgroundColor: '#10B981',
  },
  textoCat: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B5563',
  },
  textoCatActivo: {
    color: '#FFFFFF',
  },
  etiqueta: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginTop: 8,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: '#111827',
  },
  botonArchivo: {
    alignItems: 'center',
    backgroundColor: '#EAF2FC',
    borderColor: '#347CC6',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  textoBotonArchivo: {
    color: '#245D98',
    fontSize: 14,
    fontWeight: '700',
  },
  detalleArchivo: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    marginTop: 8,
    padding: 10,
  },
  nombreArchivo: {
    color: '#1F2937',
    fontSize: 13,
    fontWeight: '600',
  },
  metaArchivo: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 4,
  },
  ayudaArchivo: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 7,
  },
  grupoChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
  },
  chipActivo: {
    backgroundColor: '#10B981',
  },
  textoChip: {
    fontSize: 12,
    color: '#374151',
  },
  textoChipActivo: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  botonesPie: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 14,
  },
  btnCancelar: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#E5E7EB',
  },
  textoCancelar: {
    color: '#374151',
    fontWeight: '600',
  },
  btnGuardar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#10B981',
    alignItems: 'center',
  },
  textoGuardar: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});