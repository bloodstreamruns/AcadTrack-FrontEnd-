import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function TarjetaCalificacion({ item, alEditar, alEliminar }) {
  const porcentaje = item.notaMaxima > 0
    ? ((item.notaObtenida / item.notaMaxima) * 100).toFixed(1)
    : 0;

  return (
    <View style={styles.tarjeta}>
      <View style={styles.encabezado}>
        <View style={{ flex: 1 }}>
          <Text style={styles.asignatura}>{item.asignaturaNombre}</Text>
          <Text style={styles.titulo}>{item.nombreEvaluacion}</Text>
        </View>
        <View style={styles.insigniaNota}>
          <Text style={styles.textoNota}>
            {item.notaObtenida} / {item.notaMaxima}
          </Text>
          <Text style={styles.textoPorcentaje}>{porcentaje}%</Text>
        </View>
      </View>

      <View style={styles.detalles}>
        <Text style={styles.meta}>Tipo: {item.tipoEvaluacion}</Text>
        <Text style={styles.meta}>Periodo: {item.periodoNombre}</Text>
        <Text style={styles.meta}>Fecha: {item.fecha}</Text>
      </View>

      {item.observaciones ? (
        <Text style={styles.observaciones}>Obs: {item.observaciones}</Text>
      ) : null}

      <View style={styles.acciones}>
        <TouchableOpacity style={styles.btnEditar} onPress={() => alEditar(item)}>
          <Text style={styles.textoBtnEditar}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnEliminar} onPress={() => alEliminar(item.id)}>
          <Text style={styles.textoBtnEliminar}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  encabezado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  asignatura: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
    textTransform: 'uppercase',
  },
  titulo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginTop: 2,
  },
  insigniaNota: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  textoNota: {
    fontSize: 14,
    fontWeight: '800',
    color: '#047857',
  },
  textoPorcentaje: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '600',
  },
  detalles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 8,
  },
  meta: {
    fontSize: 12,
    color: '#6B7280',
  },
  observaciones: {
    fontSize: 13,
    color: '#374151',
    fontStyle: 'italic',
    backgroundColor: '#F9FAFB',
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
  acciones: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  btnEditar: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#E0F2FE',
    borderRadius: 6,
  },
  textoBtnEditar: {
    color: '#0369A1',
    fontSize: 12,
    fontWeight: '600',
  },
  btnEliminar: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FEE2E2',
    borderRadius: 6,
  },
  textoBtnEliminar: {
    color: '#B91C1C',
    fontSize: 12,
    fontWeight: '600',
  },
});