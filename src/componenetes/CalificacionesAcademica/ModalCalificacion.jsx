import React, { useState, useEffect } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import {
  TIPOS_EVALUACION,
} from './datosCalificacionesAcademicas';
import { esFechaISOValida } from '../plantillas/ComponentesAcademicos';

export default function ModalCalificacion({
  visible,
  alCerrar,
  alGuardar,
  calificacionEditar,
  asignaturas = [],
  periodos = [],
}) {
  const [nombreEvaluacion, setNombreEvaluacion] = useState('');
  const [tipoEvaluacion, setTipoEvaluacion] = useState('');
  const [asignaturaId, setAsignaturaId] = useState('');
  const [periodoId, setPeriodoId] = useState('');
  const [notaObtenida, setNotaObtenida] = useState('');
  const [notaMaxima, setNotaMaxima] = useState('');
  const [fecha, setFecha] = useState('');
  const [observaciones, setObservaciones] = useState('');

  useEffect(() => {
    if (calificacionEditar) {
      setNombreEvaluacion(calificacionEditar.nombreEvaluacion);
      setTipoEvaluacion(calificacionEditar.tipoEvaluacion);
      setAsignaturaId(String(calificacionEditar.asignaturaId));
      setPeriodoId(String(calificacionEditar.periodoId));
      setNotaObtenida(String(calificacionEditar.notaObtenida));
      setNotaMaxima(String(calificacionEditar.notaMaxima));
      setFecha(calificacionEditar.fecha);
      setObservaciones(calificacionEditar.observaciones || '');
    } else {
      setNombreEvaluacion('');
      setTipoEvaluacion('');
      setAsignaturaId('');
      setPeriodoId('');
      setNotaObtenida('');
      setNotaMaxima('');
      setFecha('');
      setObservaciones('');
    }
  }, [calificacionEditar, visible]);

  const manejarGuardado = async () => {
    const obtenida = parseFloat(notaObtenida);
    const maxima = parseFloat(notaMaxima);

    if (!nombreEvaluacion.trim()) {
      Alert.alert('Validación', 'Ingresa el nombre de la evaluación.');
      return;
    }
    if (!TIPOS_EVALUACION.includes(tipoEvaluacion)) {
      Alert.alert('Validación', 'Selecciona el tipo de evaluación.');
      return;
    }
    if (!esFechaISOValida(fecha.trim())) {
      Alert.alert('Validación', 'Ingresa una fecha válida con el formato AAAA-MM-DD.');
      return;
    }

    // Validación: Verificar asignatura y periodo
    const asignaturaObj = asignaturas.find((a) => String(a.id) === String(asignaturaId));
    const periodoObj = periodos.find((p) => String(p.id) === String(periodoId));
    if (!asignaturaObj || !periodoObj) {
      Alert.alert('Validación', 'Debes seleccionar una asignatura y un periodo válidos.');
      return;
    }

    // Validación: Nota máxima mayor que cero
    if (isNaN(maxima) || maxima <= 0) {
      Alert.alert('Validación', 'La nota máxima debe ser mayor que cero.');
      return;
    }

    // Validación: Nota igual o mayor a cero
    if (isNaN(obtenida) || obtenida < 0) {
      Alert.alert('Validación', 'La nota obtenida debe ser igual o mayor a cero.');
      return;
    }

    // Validación: Nota no superior a la nota máxima
    if (obtenida > maxima) {
      Alert.alert('Validación', 'La nota obtenida no puede ser superior a la nota máxima.');
      return;
    }

    try {
      await alGuardar({
      nombre: nombreEvaluacion.trim(),
      tipo: tipoEvaluacion,
      asignaturaId: Number(asignaturaObj.id),
      periodoId: Number(periodoObj.id),
      nota: obtenida,
      notaMaxima: maxima,
      fecha: fecha.trim(),
      observacion: observaciones.trim(),
      });
      alCerrar();
    } catch (error) {
      Alert.alert('No se pudo guardar', error.message);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.fondoModal}
      >
        <View style={styles.contenedorModal}>
          <Text style={styles.tituloModal}>
            {calificacionEditar ? 'Editar Calificación' : 'Registrar Calificación'}
          </Text>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.etiqueta}>Nombre de evaluación *</Text>
            <TextInput
              style={styles.input}
              value={nombreEvaluacion}
              onChangeText={setNombreEvaluacion}
              placeholder="Ej. Primer Parcial"
            />

            <Text style={styles.etiqueta}>Tipo de evaluación *</Text>
            <View style={styles.grupoOpciones}>
              {TIPOS_EVALUACION.map((tipo) => (
                <TouchableOpacity
                  key={tipo}
                  style={[styles.chip, tipoEvaluacion === tipo && styles.chipActivo]}
                  onPress={() => setTipoEvaluacion(tipo)}
                >
                  <Text
                    style={[
                      styles.textoChip,
                      tipoEvaluacion === tipo && styles.textoChipActivo,
                    ]}
                  >
                    {tipo}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.etiqueta}>Asignatura *</Text>
            <View style={styles.grupoOpciones}>
              {asignaturas.map((asig) => (
                <TouchableOpacity
                  key={asig.id}
                  style={[styles.chip, String(asignaturaId) === String(asig.id) && styles.chipActivo]}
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

            <Text style={styles.etiqueta}>Periodo *</Text>
            <View style={styles.grupoOpciones}>
              {periodos.map((per) => (
                <TouchableOpacity
                  key={per.id}
                  style={[styles.chip, String(periodoId) === String(per.id) && styles.chipActivo]}
                  onPress={() => setPeriodoId(String(per.id))}
                >
                  <Text
                    style={[
                      styles.textoChip,
                      String(periodoId) === String(per.id) && styles.textoChipActivo,
                    ]}
                  >
                    {per.periodoquecursa} {per['año']}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.filaDoble}>
              <View style={{ flex: 1 }}>
                <Text style={styles.etiqueta}>Nota obtenida *</Text>
                <TextInput
                  style={styles.input}
                  value={notaObtenida}
                  onChangeText={setNotaObtenida}
                  keyboardType="numeric"
                  placeholder="0"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.etiqueta}>Nota máxima *</Text>
                <TextInput
                  style={styles.input}
                  value={notaMaxima}
                  onChangeText={setNotaMaxima}
                  keyboardType="numeric"
                  placeholder="100"
                />
              </View>
            </View>

            <Text style={styles.etiqueta}>Fecha (AAAA-MM-DD)</Text>
            <TextInput
              style={styles.input}
              value={fecha}
              onChangeText={setFecha}
              placeholder="AAAA-MM-DD"
            />

            <Text style={styles.etiqueta}>Observaciones</Text>
            <TextInput
              style={[styles.input, { height: 70, textAlignVertical: 'top' }]}
              value={observaciones}
              onChangeText={setObservaciones}
              multiline
              placeholder="Comentarios adicionales..."
            />
          </ScrollView>

          <View style={styles.botonesPie}>
            <TouchableOpacity style={styles.btnCancelar} onPress={alCerrar}>
              <Text style={styles.textoCancelar}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnGuardar} onPress={manejarGuardado}>
              <Text style={styles.textoGuardar}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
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
    marginBottom: 12,
  },
  etiqueta: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
    marginTop: 8,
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
  grupoOpciones: {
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
  filaDoble: {
    flexDirection: 'row',
    gap: 10,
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
  },
  textoGuardar: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});