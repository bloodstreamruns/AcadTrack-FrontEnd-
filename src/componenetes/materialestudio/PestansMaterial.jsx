import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function PestanasMaterial({ filtroTipo, alCambiarFiltroTipo }) {
  const opciones = [
    { id: 'todos', etiqueta: 'Todos' },
    { id: 'apunte', etiqueta: 'Apuntes' },
    { id: 'PDF', etiqueta: 'PDF' },
    { id: 'Word', etiqueta: 'Word' },
    { id: 'PowerPoint', etiqueta: 'PPT' },
  ];

  return (
    <View style={styles.contenedor}>
      {opciones.map((op) => {
        const activo = filtroTipo === op.id;
        return (
          <TouchableOpacity
            key={op.id}
            style={[styles.pestana, activo && styles.pestanaActiva]}
            onPress={() => alCambiarFiltroTipo(op.id)}
          >
            <Text style={[styles.texto, activo && styles.textoActivo]}>
              {op.etiqueta}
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
    marginBottom: 12,
  },
  pestana: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  pestanaActiva: {
    backgroundColor: '#10B981',
  },
  texto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
  },
  textoActivo: {
    color: '#FFFFFF',
  },
});