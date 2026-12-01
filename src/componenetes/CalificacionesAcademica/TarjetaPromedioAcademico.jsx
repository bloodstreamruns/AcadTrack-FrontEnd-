import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function TarjetaPromedioAcademico({ calificaciones }) {
  const calificacionesValidas = calificaciones.filter(
    (item) =>
      Number.isFinite(item.notaObtenida) &&
      Number.isFinite(item.notaMaxima) &&
      item.notaObtenida >= 0 &&
      item.notaMaxima > 0 &&
      item.notaObtenida <= item.notaMaxima,
  );

  const notaObtenida = calificacionesValidas.reduce(
    (total, item) => total + item.notaObtenida,
    0,
  );
  const notaMaxima = calificacionesValidas.reduce(
    (total, item) => total + item.notaMaxima,
    0,
  );
  const promedio = notaMaxima > 0
    ? ((notaObtenida / notaMaxima) * 100).toFixed(1)
    : null;

  return (
    <View style={styles.tarjeta}>
      <View style={styles.contenido}>
        <Text style={styles.etiqueta}>PROMEDIO ACADÉMICO</Text>
        {promedio === null ? (
          <Text style={styles.sinNotas}>Sin calificaciones</Text>
        ) : (
          <Text style={styles.promedio}>{promedio}%</Text>
        )}
        <Text style={styles.detalle}>
          {promedio === null
            ? 'Tu promedio aparecerá cuando tengas notas registradas.'
            : `${calificacionesValidas.length} evaluaciones registradas`}
        </Text>
      </View>
      <View style={styles.indicador}>
        <View
          style={[
            styles.progreso,
            { width: `${promedio === null ? 0 : Number(promedio)}%` },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E4EAF2',
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    padding: 17,
  },
  contenido: {
    alignItems: 'center',
  },
  etiqueta: {
    color: '#718096',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  promedio: {
    color: '#173B65',
    fontSize: 36,
    fontWeight: '800',
    marginTop: 4,
  },
  sinNotas: {
    color: '#173B65',
    fontSize: 22,
    fontWeight: '700',
    marginTop: 8,
  },
  detalle: {
    color: '#718096',
    fontSize: 12,
    marginTop: 2,
  },
  indicador: {
    backgroundColor: '#EAF2FC',
    borderRadius: 5,
    height: 8,
    marginTop: 15,
    overflow: 'hidden',
    width: '100%',
  },
  progreso: {
    backgroundColor: '#347CC6',
    borderRadius: 5,
    height: '100%',
  },
});
