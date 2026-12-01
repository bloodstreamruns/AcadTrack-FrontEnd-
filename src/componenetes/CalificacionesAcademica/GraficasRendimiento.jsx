import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function GraficasRendimiento({ calificaciones, asignaturas }) {
  const calificacionesValidas = (calificaciones || []).filter(
    (item) =>
      Number.isFinite(item.notaObtenida) &&
      Number.isFinite(item.notaMaxima) &&
      item.notaObtenida >= 0 &&
      item.notaMaxima > 0 &&
      item.notaObtenida <= item.notaMaxima,
  );

  if (calificacionesValidas.length === 0) {
    return (
      <View style={styles.vacio}>
        <Text style={styles.textoVacio}>
          No hay calificaciones para mostrar en el historial.
        </Text>
      </View>
    );
  }

  const resumenAsignaturas = asignaturas
    .map((asig) => {
      const notasAsig = calificacionesValidas.filter(
        (c) => c.asignaturaId === asig.id,
      );
      if (notasAsig.length === 0) return null;

      const obtenido = notasAsig.reduce((sum, n) => sum + n.notaObtenida, 0);
      const maximo = notasAsig.reduce((sum, n) => sum + n.notaMaxima, 0);
      const porcentaje = maximo > 0 ? ((obtenido / maximo) * 100).toFixed(1) : 0;

      return {
        id: asig.id,
        nombre: asig.nombre,
        obtenido,
        maximo,
        porcentaje: Number(porcentaje),
      };
    })
    .filter(Boolean);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.tituloSeccion}>Gráfica de Rendimiento por Asignatura</Text>
      {resumenAsignaturas.map((item) => (
        <View key={item.id} style={styles.filaBarra}>
          <View style={styles.infoBarra}>
            <Text style={styles.nombreAsignatura}>{item.nombre}</Text>
            <Text style={styles.puntosTexto}>
              {item.obtenido}/{item.maximo} pts ({item.porcentaje}%)
            </Text>
          </View>
          <View style={styles.fondoBarra}>
            <View
              style={[
                styles.rellenoBarra,
                {
                  width: `${Math.min(item.porcentaje, 100)}%`,
                  backgroundColor: item.porcentaje >= 70 ? '#10B981' : '#F59E0B',
                },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  vacio: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  textoVacio: {
    color: '#6B7280',
    textAlign: 'center',
    fontSize: 14,
  },
  tituloSeccion: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  filaBarra: {
    marginBottom: 14,
  },
  infoBarra: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  nombreAsignatura: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  puntosTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
  },
  fondoBarra: {
    height: 10,
    backgroundColor: '#E5E7EB',
    borderRadius: 5,
    overflow: 'hidden',
  },
  rellenoBarra: {
    height: '100%',
    borderRadius: 5,
  },
});