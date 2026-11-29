import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import {
  ASIGNATURAS_ESTUDIO,
  TIPOS_DOCUMENTO_PERMITIDOS,
  TAMANO_MAXIMO_MB,
} from './datosMaterialEstudio';

export default function ModalMaterial({
  visible,
  alCerrar,
  alGuardar,
  materialConsulta,
}) {
  const [categoria, setCategoria] = useState('apunte'); // 'apunte' | 'archivo'
  const [asignaturaId, setAsignaturaId] = useState(ASIGNATURAS_ESTUDIO[0]?.id || '');

  // Campos de Apuntes
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [fecha, setFecha] = useState('');

  // Campos de Archivos
  const [nombreDoc, setNombreDoc] = useState('');
  const [tipoDocumento, setTipoDocumento] = useState('');
  const [nombreArchivo, setNombreArchivo] = useState('');
  const [tamanoMB, setTamanoMB] = useState('');

  useEffect(() => {
    if (!materialConsulta && visible) {
      setCategoria('apunte');
      setAsignaturaId(ASIGNATURAS_ESTUDIO[0]?.id || '');
      setTitulo('');
      setContenido('');
      setFecha(new Date().toISOString().split('T')[0]);
      setNombreDoc('');
      setTipoDocumento('');
      setNombreArchivo('');
      setTamanoMB('');
    }
  }, [visible, materialConsulta]);

  // Modo solo lectura cuando se presiona "Consultar"
  if (materialConsulta) {
    const esApunte = materialConsulta.categoria === 'apunte';
    return (
      <Modal visible={visible} animationType="fade" transparent>
        <View style={styles.fondoModal}>
          <View style={styles.contenedorModal}>
            <Text style={styles.tituloModal}>
              {esApunte ? materialConsulta.titulo : materialConsulta.nombre}
            </Text>
            <Text style={styles.metaConsulta}>
              Asignatura: {materialConsulta.asignaturaNombre} | Fecha: {materialConsulta.fecha}
            </Text>

            <ScrollView style={{ marginVertical: 12 }}>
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
        </View>
      </Modal>
    );
  }

  const validarYGuardar = () => {
    // Validación: Asignatura existente
    const asignaturaObj = ASIGNATURAS_ESTUDIO.find((a) => a.id === asignaturaId);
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

      alGuardar({
        id: `mat-${Date.now()}`,
        categoria: 'apunte',
        titulo: tituloLimpio,
        contenido: contenido.trim(),
        fecha: fecha.trim() || new Date().toISOString().split('T')[0],
        asignaturaId: asignaturaObj.id,
        asignaturaNombre: asignaturaObj.nombre,
      });
      alCerrar();
    } else {
      // Validaciones de Archivos
      if (!nombreDoc.trim() || !nombreArchivo.trim()) {
        Alert.alert('Validación', 'Ingresa el nombre y el archivo a subir.');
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

      // Validación: Tamaño máximo de 15 MB
      const peso = parseFloat(tamanoMB);
      if (isNaN(peso) || peso <= 0 || peso > TAMANO_MAXIMO_MB) {
        Alert.alert(
          'Validación',
          `El archivo debe pesar más de 0 MB y un máximo de ${TAMANO_MAXIMO_MB} MB.`
        );
        return;
      }

      alGuardar({
        id: `mat-${Date.now()}`,
        categoria: 'archivo',
        nombre: nombreDoc.trim(),
        tipoDocumento,
        nombreArchivo: nombreArchivo.trim(),
        tamanoMB: peso,
        fecha: new Date().toISOString().split('T')[0],
        asignaturaId: asignaturaObj.id,
        asignaturaNombre: asignaturaObj.nombre,
      });
      alCerrar();
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.fondoModal}>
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

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.etiqueta}>Asignatura *</Text>
            <View style={styles.grupoChips}>
              {ASIGNATURAS_ESTUDIO.map((asig) => (
                <TouchableOpacity
                  key={asig.id}
                  style={[
                    styles.chip,
                    asignaturaId === asig.id && styles.chipActivo,
                  ]}
                  onPress={() => setAsignaturaId(asig.id)}
                >
                  <Text
                    style={[
                      styles.textoChip,
                      asignaturaId === asig.id && styles.textoChipActivo,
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

                <Text style={styles.etiqueta}>Fecha</Text>
                <TextInput
                  style={styles.input}
                  value={fecha}
                  onChangeText={setFecha}
                  placeholder="2026-11-29"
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

                <Text style={styles.etiqueta}>Tipo de documento (PDF, Word, PowerPoint) *</Text>
                <View style={styles.grupoChips}>
                  {TIPOS_DOCUMENTO_PERMITIDOS.map((tipo) => (
                    <TouchableOpacity
                      key={tipo}
                      style={[
                        styles.chip,
                        tipoDocumento === tipo && styles.chipActivo,
                      ]}
                      onPress={() => setTipoDocumento(tipo)}
                    >
                      <Text
                        style={[
                          styles.textoChip,
                          tipoDocumento === tipo && styles.textoChipActivo,
                        ]}
                      >
                        {tipo}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.etiqueta}>Archivo *</Text>
                <TextInput
                  style={styles.input}
                  value={nombreArchivo}
                  onChangeText={setNombreArchivo}
                  placeholder="documento.pdf / notas.docx / clase.pptx"
                />

                <Text style={styles.etiqueta}>Tamaño en MB (Máx. 15 MB) *</Text>
                <TextInput
                  style={styles.input}
                  value={tamanoMB}
                  onChangeText={setTamanoMB}
                  keyboardType="numeric"
                  placeholder="Ej. 3.5"
                />
              </>
            )}
          </ScrollView>

          <View style={styles.botonesPie}>
            <TouchableOpacity style={styles.btnCancelar} onPress={alCerrar}>
              <Text style={styles.textoCancelar}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnGuardar} onPress={validarYGuardar}>
              <Text style={styles.textoGuardar}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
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