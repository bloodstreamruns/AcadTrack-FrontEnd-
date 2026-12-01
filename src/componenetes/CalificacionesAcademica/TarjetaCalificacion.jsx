import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function TarjetaCalificacion({ item }) {
  const porcentaje = item.notaMaxima > 0
    ? ((item.notaObtenida / item.notaMaxima) * 100).toFixed(1)
    : '0.0';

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
        <Text style={styles.meta}>
          <Text style={styles.etiqueta}>Tipo: </Text>{item.tipoEvaluacion}
        </Text>
        <Text style={styles.meta}>
          <Text style={styles.etiqueta}>Periodo: </Text>{item.periodoNombre}
        </Text>
        <Text style={styles.meta}>
          <Text style={styles.etiqueta}>Fecha: </Text>{item.fecha}
        </Text>
      </View>

      <Text style={styles.observaciones}>
        <Text style={styles.etiqueta}>Observaciones: </Text>
        {item.observaciones || 'Sin observaciones.'}
      </Text>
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
    backgroundColor: '#F9FAFB',
    padding: 8,
    borderRadius: 6,
  },
  etiqueta: {
    fontWeight: '700',
    color: '#374151',
  },
});