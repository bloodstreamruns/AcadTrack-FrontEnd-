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
  ASIGNATURAS_DISPONIBLES,
  PERIODOS_DISPONIBLES,
  TIPOS_EVALUACION,
} from './datosCalificacionesAcademicas';

export default function ModalCalificacion({
  visible,
  alCerrar,
  alGuardar,
  calificacionEditar,
}) {
  const [nombreEvaluacion, setNombreEvaluacion] = useState('');
  const [tipoEvaluacion, setTipoEvaluacion] = useState(TIPOS_EVALUACION[0]);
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
      setAsignaturaId(calificacionEditar.asignaturaId);
      setPeriodoId(calificacionEditar.periodoId);
      setNotaObtenida(String(calificacionEditar.notaObtenida));
      setNotaMaxima(String(calificacionEditar.notaMaxima));
      setFecha(calificacionEditar.fecha);
      setObservaciones(calificacionEditar.observaciones || '');
    } else {
      setNombreEvaluacion('');
      setTipoEvaluacion(TIPOS_EVALUACION[0]);
      setAsignaturaId(ASIGNATURAS_DISPONIBLES[0]?.id || '');
      setPeriodoId(PERIODOS_DISPONIBLES[0]?.id || '');
      setNotaObtenida('');
      setNotaMaxima('');
      setFecha(new Date().toISOString().split('T')[0]);
      setObservaciones('');
    }
  }, [calificacionEditar, visible]);

  const manejarGuardado = () => {
    const obtenida = parseFloat(notaObtenida);
    const maxima = parseFloat(notaMaxima);

    if (!nombreEvaluacion.trim()) {
      Alert.alert('Validación', 'Ingresa el nombre de la evaluación.');
      return;
    }

    // Validación: Verificar asignatura y periodo
    const asignaturaObj = ASIGNATURAS_DISPONIBLES.find((a) => a.id === asignaturaId);
    const periodoObj = PERIODOS_DISPONIBLES.find((p) => p.id === periodoId);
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

    alGuardar({
      id: calificacionEditar ? calificacionEditar.id : `cal-${Date.now()}`,
      nombreEvaluacion: nombreEvaluacion.trim(),
      tipoEvaluacion,
      asignaturaId: asignaturaObj.id,
      asignaturaNombre: asignaturaObj.nombre,
      periodoId: periodoObj.id,
      periodoNombre: periodoObj.nombre,
      notaObtenida: obtenida,
      notaMaxima: maxima,
      fecha: fecha.trim() || new Date().toISOString().split('T')[0],
      observaciones: observaciones.trim(),
    });
    alCerrar();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.fondoModal}>
        <View style={styles.contenedorModal}>
          <Text style={styles.tituloModal}>
            {calificacionEditar ? 'Editar Calificación' : 'Registrar Calificación'}
          </Text>

          <ScrollView showsVerticalScrollIndicator={false}>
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
              {ASIGNATURAS_DISPONIBLES.map((asig) => (
                <TouchableOpacity
                  key={asig.id}
                  style={[styles.chip, asignaturaId === asig.id && styles.chipActivo]}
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

            <Text style={styles.etiqueta}>Periodo *</Text>
            <View style={styles.grupoOpciones}>
              {PERIODOS_DISPONIBLES.map((per) => (
                <TouchableOpacity
                  key={per.id}
                  style={[styles.chip, periodoId === per.id && styles.chipActivo]}
                  onPress={() => setPeriodoId(per.id)}
                >
                  <Text
                    style={[
                      styles.textoChip,
                      periodoId === per.id && styles.textoChipActivo,
                    ]}
                  >
                    {per.nombre}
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
              placeholder="2026-11-29"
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