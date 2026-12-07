import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  BotonAccion,
  CampoFormulario,
  SelectorChips,
  esFechaISOValida,
} from '../plantillas/ComponentesAcademicos';
import colores from '../plantillas/colores';

const periodosDisponibles = [
  { etiqueta: 'Primer periodo', valor: '1' },
  { etiqueta: 'Segundo periodo', valor: '2' },
  { etiqueta: 'Tercer periodo', valor: '3' },
];

const estadosPeriodo = [
  { etiqueta: 'Activo', valor: 'Activo' },
  { etiqueta: 'Finalizado', valor: 'Finalizado' },
];

const gradosDisponibles = [
  { etiqueta: 'Técnico', valor: 'Técnico' },
  { etiqueta: 'Licenciatura', valor: 'Licenciatura' },
  { etiqueta: 'Ingeniería', valor: 'Ingeniería' },
  { etiqueta: 'Maestría', valor: 'Maestría' },
  { etiqueta: 'Doctorado', valor: 'Doctorado' },
];

export default function FormularioRegistro({
  visible,
  seccion,
  registroEditar,
  asignaturas,
  onClose,
  onGuardar,
}) {
  const [codigo, setCodigo] = useState('');
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [grado, setGrado] = useState('');
  const [estadoCarrera, setEstadoCarrera] = useState('');
  const [unidadesValorativas, setUnidadesValorativas] = useState('');
  const [estadoAsignatura, setEstadoAsignatura] = useState('');
  const [anio, setAnio] = useState('');
  const [numeroPeriodo, setNumeroPeriodo] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [estadoPeriodo, setEstadoPeriodo] = useState('');
  const [asignaturaIds, setAsignaturaIds] = useState([]);

  useEffect(() => {
    if (!visible) {
      return;
    }

    setCodigo(registroEditar?.codigo || '');
    setNombre(registroEditar?.nombre || '');
    setDescripcion(registroEditar?.descripcion || '');
    setGrado(registroEditar?.grado || '');
    setEstadoCarrera(registroEditar ? (registroEditar.estado === false ? 'false' : 'true') : '');
    setUnidadesValorativas(
      registroEditar ? String(registroEditar.unidadesValorativas) : '',
    );
    setEstadoAsignatura(registroEditar ? (registroEditar.estado === false ? 'false' : 'true') : '');
    setAnio(registroEditar?.['año'] || '');
    setNumeroPeriodo(
      registroEditar?.numeroPeriodo
        ? String(registroEditar.numeroPeriodo)
        : '',
    );
    setFechaInicio((registroEditar?.fechainicio || '').slice(0, 10));
    setFechaFin((registroEditar?.fechafin || '').slice(0, 10));
    setEstadoPeriodo(registroEditar?.estado || '');
    setAsignaturaIds(registroEditar?.asignaturaIds || []);
  }, [visible, seccion, registroEditar]);

  function alternarAsignatura(id) {
    setAsignaturaIds((actuales) =>
      actuales.includes(id)
        ? actuales.filter((asignaturaId) => asignaturaId !== id)
        : [...actuales, id],
    );
  }

  async function guardar() {
    const codigoLimpio = codigo.trim();
    const nombreLimpio = nombre.trim();
    const descripcionLimpia = descripcion.trim();

    if (seccion === 'Carreras') {
      if (!codigoLimpio || !nombreLimpio || !grado || !descripcionLimpia || !estadoCarrera) {
        Alert.alert('Campos obligatorios', 'Completa todos los campos de la carrera.');
        return;
      }

      const error = await onGuardar(
        {
          codigo: codigoLimpio,
          nombre: nombreLimpio,
          descripcion: descripcionLimpia,
          grado,
          estado: estadoCarrera === 'true',
        },
        registroEditar?.id,
      );
      if (error) {
        Alert.alert('No se pudo guardar', error);
        return;
      }
    } else if (seccion === 'Asignaturas') {
      const unidades = Number(unidadesValorativas);
      if (
        !codigoLimpio ||
        !nombreLimpio ||
        !descripcionLimpia ||
        !estadoAsignatura ||
        !Number.isInteger(unidades)
      ) {
        Alert.alert('Campos obligatorios', 'Completa todos los campos de la asignatura.');
        return;
      }
      if (unidades < 1 || unidades > 10) {
        Alert.alert(
          'Unidades valorativas inválidas',
          'Las unidades valorativas deben ser un número entero entre 1 y 10.',
        );
        return;
      }

      const error = await onGuardar(
        {
          codigo: codigoLimpio,
          nombre: nombreLimpio,
          unidadesValorativas: unidades,
          descripcion: descripcionLimpia,
          estado: estadoAsignatura === 'true',
        },
        registroEditar?.id,
      );
      if (error) {
        Alert.alert('No se pudo guardar', error);
        return;
      }
    } else {
      const anioNumero = Number(anio);
      if (!/^\d{4}$/.test(anio) || anioNumero < 1900) {
        Alert.alert('Año inválido', 'Ingresa un año válido con cuatro dígitos.');
        return;
      }
      if (!numeroPeriodo) {
        Alert.alert('Periodo obligatorio', 'Selecciona el periodo académico.');
        return;
      }
      if (!estadoPeriodo) {
        Alert.alert('Estado obligatorio', 'Selecciona el estado del periodo.');
        return;
      }
      if (!esFechaISOValida(fechaInicio) || !esFechaISOValida(fechaFin)) {
        Alert.alert(
          'Fechas inválidas',
          'Ingresa fechas válidas con el formato AAAA-MM-DD.',
        );
        return;
      }
      if (fechaInicio > fechaFin) {
        Alert.alert(
          'Rango de fechas inválido',
          'La fecha de inicio no puede ser posterior a la fecha de finalización.',
        );
        return;
      }
      if (asignaturaIds.length === 0) {
        Alert.alert(
          'Asigna materias',
          'Selecciona al menos una asignatura para este periodo.',
        );
        return;
      }

      const periodo = periodosDisponibles.find(
        (opcion) => opcion.valor === numeroPeriodo,
      );
      const error = await onGuardar(
        {
          numeroPeriodo: Number(numeroPeriodo),
          periodoquecursa: periodo.etiqueta,
          'año': anio,
          fechainicio: new Date(`${fechaInicio}T00:00:00.000Z`).toISOString(),
          fechafin: new Date(`${fechaFin}T00:00:00.000Z`).toISOString(),
          estado: estadoPeriodo,
          asignaturaIds,
        },
        registroEditar?.id,
      );
      if (error) {
        Alert.alert('No se pudo guardar', error);
        return;
      }
    }

    Alert.alert(
      'Registro guardado',
      'El cambio se guardó correctamente en la API.',
    );
    onClose();
  }

  const titulo = registroEditar
    ? `Editar ${seccion.slice(0, -1).toLocaleLowerCase()}`
    : `Registrar ${seccion.slice(0, -1).toLocaleLowerCase()}`;

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.fondo}
      >
        <View style={styles.modal}>
          <View style={styles.encabezado}>
            <Text style={styles.titulo}>{titulo}</Text>
            <Pressable
              accessibilityLabel="Cerrar formulario"
              accessibilityRole="button"
              hitSlop={10}
              onPress={onClose}
            >
              <Text style={styles.cerrar}>×</Text>
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.contenido}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {seccion === 'Carreras' ? (
              <>
                <CampoFormulario
                  etiqueta="Código *"
                  onChangeText={setCodigo}
                  placeholder="Ej. ING-SIS"
                  valor={codigo}
                />
                <CampoFormulario
                  etiqueta="Nombre de la carrera *"
                  onChangeText={setNombre}
                  placeholder="Ej. Ingeniería en Sistemas"
                  valor={nombre}
                />
                <SelectorChips
                  etiqueta="Grado académico *"
                  onChange={setGrado}
                  opciones={gradosDisponibles}
                  valor={grado}
                />
                <CampoFormulario
                  etiqueta="Descripción *"
                  multiline
                  onChangeText={setDescripcion}
                  placeholder="Describe brevemente tu carrera"
                  valor={descripcion}
                />
                <SelectorChips
                  etiqueta="Estado *"
                  onChange={setEstadoCarrera}
                  opciones={[
                    { etiqueta: 'Activa', valor: 'true' },
                    { etiqueta: 'Inactiva', valor: 'false' },
                  ]}
                  valor={estadoCarrera}
                />
              </>
            ) : null}

            {seccion === 'Asignaturas' ? (
              <>
                <CampoFormulario
                  etiqueta="Código *"
                  onChangeText={setCodigo}
                  placeholder="Ej. SIS-101"
                  valor={codigo}
                />
                <CampoFormulario
                  etiqueta="Nombre *"
                  onChangeText={setNombre}
                  placeholder="Ej. Introducción a la programación"
                  valor={nombre}
                />
                <CampoFormulario
                  etiqueta="Unidades valorativas (1 a 10) *"
                  keyboardType="number-pad"
                  maxLength={2}
                  onChangeText={setUnidadesValorativas}
                  placeholder="Ej. 4"
                  valor={unidadesValorativas}
                />
                <CampoFormulario
                  etiqueta="Descripción *"
                  multiline
                  onChangeText={setDescripcion}
                  placeholder="Describe brevemente la asignatura"
                  valor={descripcion}
                />
                <SelectorChips
                  etiqueta="Estado *"
                  onChange={setEstadoAsignatura}
                  opciones={[
                    { etiqueta: 'Activa', valor: 'true' },
                    { etiqueta: 'Inactiva', valor: 'false' },
                  ]}
                  valor={estadoAsignatura}
                />
              </>
            ) : null}

            {seccion === 'Periodos' ? (
              <>
                <CampoFormulario
                  etiqueta="Año *"
                  keyboardType="number-pad"
                  maxLength={4}
                  onChangeText={setAnio}
                  placeholder="AAAA"
                  valor={anio}
                />
                <SelectorChips
                  etiqueta="Periodo académico *"
                  onChange={setNumeroPeriodo}
                  opciones={periodosDisponibles}
                  valor={numeroPeriodo}
                />
                <CampoFormulario
                  etiqueta="Fecha de inicio (AAAA-MM-DD) *"
                  maxLength={10}
                  onChangeText={setFechaInicio}
                  placeholder="AAAA-MM-DD"
                  valor={fechaInicio}
                />
                <CampoFormulario
                  etiqueta="Fecha de finalización (AAAA-MM-DD) *"
                  maxLength={10}
                  onChangeText={setFechaFin}
                  placeholder="AAAA-MM-DD"
                  valor={fechaFin}
                />
                <SelectorChips
                  etiqueta="Estado *"
                  onChange={setEstadoPeriodo}
                  opciones={estadosPeriodo}
                  valor={estadoPeriodo}
                />
                <View style={styles.grupoAsignaturas}>
                  <Text style={styles.etiqueta}>Asignaturas que cursarás *</Text>
                  {asignaturas.length > 0 ? (
                    <View style={styles.listaAsignaturas}>
                      {asignaturas.map((asignatura) => {
                        const seleccionada = asignaturaIds.includes(asignatura.id);
                        return (
                          <Pressable
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: seleccionada }}
                            key={asignatura.id}
                            onPress={() => alternarAsignatura(asignatura.id)}
                            style={[
                              styles.asignatura,
                              seleccionada && styles.asignaturaSeleccionada,
                            ]}
                          >
                            <Text
                              style={[
                                styles.textoAsignatura,
                                seleccionada && styles.textoAsignaturaSeleccionada,
                              ]}
                            >
                              {asignatura.codigo} · {asignatura.nombre}
                            </Text>
                            <Text style={styles.marcaSeleccion}>
                              {seleccionada ? '✓' : '+'}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : (
                    <Text style={styles.sinAsignaturas}>
                      Primero agrega asignaturas a tu carrera.
                    </Text>
                  )}
                </View>
              </>
            ) : null}
          </ScrollView>

          <View style={styles.pie}>
            <BotonAccion onPress={onClose} secundario texto="Cancelar" />
            <BotonAccion onPress={guardar} texto="Guardar" />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: {
    backgroundColor: '#172B4366',
    flex: 1,
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: colores.fondo,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '92%',
    paddingBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  encabezado: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  titulo: {
    color: colores.texto,
    flex: 1,
    fontSize: 19,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  cerrar: {
    color: colores.textoSecundario,
    fontSize: 28,
    lineHeight: 31,
  },
  contenido: {
    paddingBottom: 8,
  },
  grupoAsignaturas: {
    marginBottom: 12,
  },
  etiqueta: {
    color: colores.texto,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  listaAsignaturas: {
    gap: 8,
  },
  asignatura: {
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  asignaturaSeleccionada: {
    backgroundColor: colores.azulClaro,
    borderColor: colores.azul,
  },
  textoAsignatura: {
    color: colores.texto,
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    paddingRight: 8,
  },
  textoAsignaturaSeleccionada: {
    color: colores.azulOscuro,
  },
  marcaSeleccion: {
    color: colores.azul,
    fontSize: 18,
    fontWeight: '800',
  },
  sinAsignaturas: {
    color: colores.textoSecundario,
    fontSize: 12,
    lineHeight: 18,
  },
  pie: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 10,
  },
});
