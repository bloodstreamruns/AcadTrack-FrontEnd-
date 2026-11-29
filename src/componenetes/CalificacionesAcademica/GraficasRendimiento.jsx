import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function GraficasRendimiento({ calificaciones, asignaturas }) {
  // Validación: No calcular promedios cuando no existan calificaciones
  if (!calificaciones || calificaciones.length === 0) {
    return (
      <View style={styles.vacio}>
        <Text style={styles.textoVacio}>
          No existen calificaciones registradas para calcular promedios ni mostrar gráficas.
        </Text>
      </View>
    );
  }

  // Promedio general porcentual
  const sumaPorcentajes = calificaciones.reduce((acc, item) => {
    return acc + (item.notaObtenida / item.notaMaxima) * 100;
  }, 0);
  const promedioGeneral = (sumaPorcentajes / calificaciones.length).toFixed(2);

  // Rendimiento agrupado por asignatura
  const resumenAsignaturas = asignaturas
    .map((asig) => {
      const notasAsig = calificaciones.filter((c) => c.asignaturaId === asig.id);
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
      <View style={styles.tarjetaPromedio}>
        <Text style={styles.etiquetaPromedio}>Promedio Académico General</Text>
        <Text style={styles.valorPromedio}>{promedioGeneral}%</Text>
        <Text style={styles.subtextoPromedio}>
          Basado en {calificaciones.length} evaluación(es)
        </Text>
      </View>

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
  tarjetaPromedio: {
    backgroundColor: '#ECFDF5',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginBottom: 18,
  },
  etiquetaPromedio: {
    fontSize: 13,
    fontWeight: '600',
    color: '#065F46',
  },
  valorPromedio: {
    fontSize: 32,
    fontWeight: '800',
    color: '#047857',
    marginVertical: 4,
  },
  subtextoPromedio: {
    fontSize: 12,
    color: '#059669',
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