import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function TarjetaMaterial({
  item,
  alConsultar,
  alDescargar,
  alEliminar,
}) {
  const esApunte = item.categoria === 'apunte';

  return (
    <View style={styles.tarjeta}>
      <View style={styles.filaSuperior}>
        <Text style={styles.asignatura}>{item.asignaturaNombre}</Text>
        <View style={[styles.badge, esApunte ? styles.badgeApunte : styles.badgeArchivo]}>
          <Text style={styles.textoBadge}>
            {esApunte ? 'Apunte' : item.tipoDocumento}
          </Text>
        </View>
      </View>

      <Text style={styles.titulo}>{esApunte ? item.titulo : item.nombre}</Text>

      {esApunte ? (
        <Text style={styles.contenido} numberOfLines={2}>
          {item.contenido}
        </Text>
      ) : (
        <Text style={styles.archivoMeta}>
          Archivo: {item.nombreArchivo} ({item.tamanoMB} MB)
        </Text>
      )}

      <Text style={styles.fecha}>Fecha: {item.fecha}</Text>

      {/* Botones para consultar y descargar */}
      <View style={styles.botonesAccion}>
        <TouchableOpacity
          style={styles.btnConsultar}
          onPress={() => alConsultar(item)}
        >
          <Text style={styles.textoConsultar}>Consultar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnDescargar}
          onPress={() => alDescargar(item)}
        >
          <Text style={styles.textoDescargar}>Descargar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnEliminar}
          onPress={() => alEliminar(item.id)}
        >
          <Text style={styles.textoEliminar}>Eliminar</Text>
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
  filaSuperior: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  asignatura: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
    textTransform: 'uppercase',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeApunte: {
    backgroundColor: '#FEF3C7',
  },
  badgeArchivo: {
    backgroundColor: '#DBEAFE',
  },
  textoBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1F2937',
  },
  titulo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  contenido: {
    fontSize: 13,
    color: '#4B5563',
    marginBottom: 6,
  },
  archivoMeta: {
    fontSize: 13,
    color: '#2563EB',
    marginBottom: 6,
  },
  fecha: {
    fontSize: 11,
    color: '#9CA3AF',
    marginBottom: 10,
  },
  botonesAccion: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  btnConsultar: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  textoConsultar: {
    color: '#047857',
    fontSize: 12,
    fontWeight: '600',
  },
  btnDescargar: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  textoDescargar: {
    color: '#0369A1',
    fontSize: 12,
    fontWeight: '600',
  },
  btnEliminar: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  textoEliminar: {
    color: '#B91C1C',
    fontSize: 12,
    fontWeight: '600',
  },
});