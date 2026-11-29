import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function PestanasCalificaciones({ pestanaActiva, alCambiarPestana }) {
  const pestanas = [
    { id: 'historial', etiqueta: 'Historial de Notas' },
    { id: 'graficas', etiqueta: 'Rendimiento y Promedio' },
  ];

  return (
    <View style={styles.contenedor}>
      {pestanas.map((item) => {
        const activa = pestanaActiva === item.id;
        return (
          <TouchableOpacity
            key={item.id}
            style={[styles.botonPestana, activa && styles.botonActivo]}
            onPress={() => alCambiarPestana(item.id)}
          >
            <Text style={[styles.textoPestana, activa && styles.textoActivo]}>
              {item.etiqueta}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    backgroundColor: '#E5E7EB',
    borderRadius: 10,
    padding: 4,
    marginBottom: 14,
  },
  botonPestana: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  botonActivo: {
    backgroundColor: '#10B981',
  },
  textoPestana: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B5563',
  },
  textoActivo: {
    color: '#FFFFFF',
  },
});