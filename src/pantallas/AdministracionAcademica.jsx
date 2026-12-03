import { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FormularioRegistro from '../componenetes/administracionAcademica/FormularioRegistro';
import ModalRegistro from '../componenetes/administracionAcademica/ModalRegistro';
import PestanasAdministracion from '../componenetes/administracionAcademica/PestanasAdministracion';
import TarjetaRegistro from '../componenetes/administracionAcademica/TarjetaRegistro';
import { useAdministracionAcademica } from '../componenetes/administracionAcademica/AdministracionAcademicaContext';
import { seccionesAdministracion } from '../componenetes/administracionAcademica/datosAdministracionAcademica';
import NavegacionInferior from '../componenetes/plantillas/NavegacionInferior';
import colores from '../componenetes/plantillas/colores';

export default function AdministracionAcademica() {
  const [seccionActiva, setSeccionActiva] = useState('Carreras');
  const [busqueda, setBusqueda] = useState('');
  const [registroSeleccionado, setRegistroSeleccionado] = useState(null);
  const [formularioVisible, setFormularioVisible] = useState(false);
  const [registroEditar, setRegistroEditar] = useState(null);
  const {
    carrera,
    asignaturas,
    periodos,
    guardarCarrera,
    guardarAsignatura,
    guardarPeriodo,
    eliminarCarrera,
    eliminarAsignatura,
    eliminarPeriodo,
    errorApi,
    cargando,
  } = useAdministracionAcademica();

  const registrosPorSeccion = useMemo(() => ({
    Carreras: carrera
      ? [{
          ...carrera,
          resumen: carrera.grado,
          campos: [
            { etiqueta: 'Código', valor: carrera.codigo },
            { etiqueta: 'Nombre', valor: carrera.nombre },
            { etiqueta: 'Descripción', valor: carrera.descripcion },
            { etiqueta: 'Grado', valor: carrera.grado },
            { etiqueta: 'Estado', valor: carrera.estado ? 'Activa' : 'Inactiva' },
          ],
        }]
      : [],
    Asignaturas: asignaturas.map((asignatura) => ({
      ...asignatura,
      activo: asignatura.estado,
      resumen: `${asignatura.unidadesValorativas} unidades valorativas`,
      campos: [
        { etiqueta: 'Código', valor: asignatura.codigo },
        { etiqueta: 'Nombre', valor: asignatura.nombre },
        {
          etiqueta: 'Unidades valorativas',
          valor: String(asignatura.unidadesValorativas),
        },
        { etiqueta: 'Descripción', valor: asignatura.descripcion },
        { etiqueta: 'Estado', valor: asignatura.estado ? 'Activa' : 'Inactiva' },
        { etiqueta: 'Carrera', valor: carrera?.nombre || '' },
      ],
    })),
    Periodos: periodos.map((periodo) => ({
      ...periodo,
      codigo: `${periodo['año']}-P${periodo.numeroPeriodo}`,
      nombre: periodo.periodoquecursa,
      resumen: `${periodo['año']} · ${periodo.estado} · ${periodo.asignaturaIds.length} asignaturas`,
      activo: periodo.estado === 'Activo',
      campos: [
        { etiqueta: 'Periodo', valor: periodo.periodoquecursa },
        { etiqueta: 'Año', valor: periodo['año'] },
        { etiqueta: 'Fecha de inicio', valor: periodo.fechainicio },
        { etiqueta: 'Fecha de finalización', valor: periodo.fechafin },
        { etiqueta: 'Estado', valor: periodo.estado },
        {
          etiqueta: 'Asignaturas',
          valor: periodo.asignaturaIds
          .map((id) => asignaturas.find((asignatura) => String(asignatura.id) === String(id))?.nombre)
            .filter(Boolean)
            .join(', '),
        },
      ],
    })),
  }), [carrera, asignaturas, periodos]);

  const registrosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase();
    const registros = registrosPorSeccion[seccionActiva];

    if (!termino) {
      return registros;
    }

    return registros.filter((registro) =>
      [
        registro.codigo,
        registro.nombre,
        registro.resumen,
        ...registro.campos.map((campo) => campo.valor),
      ]
        .join(' ')
        .toLocaleLowerCase()
        .includes(termino),
    );
  }, [busqueda, seccionActiva, registrosPorSeccion]);

  function seleccionarSeccion(seccion) {
    if (!carrera && seccion !== 'Carreras') {
      Alert.alert(
        'Registra tu carrera primero',
        'La lista de asignaturas y periodos estará disponible después de registrar tu carrera.',
      );
      setSeccionActiva('Carreras');
      setBusqueda('');
      return;
    }

    setSeccionActiva(seccion);
    setBusqueda('');
  }

  function abrirFormulario(registro = null) {
    if (!carrera && seccionActiva !== 'Carreras') {
      Alert.alert('Registra tu carrera primero', 'Luego podrás agregar asignaturas y periodos.');
      return;
    }

    if (
      seccionActiva === 'Periodos' &&
      !asignaturas.some((asignatura) => asignatura.estado)
    ) {
      Alert.alert(
        'Agrega asignaturas primero',
        'Necesitas al menos una asignatura activa para registrar un periodo.',
      );
      return;
    }

    setRegistroSeleccionado(null);
    setRegistroEditar(registro);
    setFormularioVisible(true);
  }

  async function guardarRegistro(datos, id) {
    if (seccionActiva === 'Carreras') {
      return guardarCarrera(datos, id);
    }
    if (seccionActiva === 'Asignaturas') {
      return guardarAsignatura(datos, id);
    }
    return guardarPeriodo(datos, id);
  }

  function eliminarRegistro() {
    if (!registroSeleccionado) {
      return;
    }

    Alert.alert(
      'Eliminar registro',
      `¿Quieres eliminar ${registroSeleccionado.nombre}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            let error;
            if (seccionActiva === 'Carreras') {
              error = await eliminarCarrera(registroSeleccionado.id);
            } else if (seccionActiva === 'Asignaturas') {
              error = await eliminarAsignatura(registroSeleccionado.id);
            } else {
              error = await eliminarPeriodo(registroSeleccionado.id);
            }

            if (error) {
              Alert.alert('No se puede eliminar', error);
              return;
            }
            setRegistroSeleccionado(null);
          },
        },
      ],
    );
  }

  const registroUnicoCarrera = seccionActiva === 'Carreras' && Boolean(carrera);
  const botonDeshabilitado =
    (seccionActiva === 'Asignaturas' && !carrera) ||
    (seccionActiva === 'Periodos' &&
      (!carrera || !asignaturas.some((asignatura) => asignatura.estado)));

  const mensajeVacio = busqueda
    ? 'Prueba con otro término de búsqueda.'
    : seccionActiva === 'Carreras'
      ? 'Registra la carrera que estás cursando para comenzar.'
      : seccionActiva === 'Asignaturas'
        ? 'Agrega las asignaturas que forman parte de tu carrera.'
        : 'Registra el año, las fechas y las asignaturas de cada periodo.';

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.contenido}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {errorApi ? (
          <Text style={styles.errorApi}>Error al cargar desde la API: {errorApi}</Text>
        ) : null}
        {cargando ? <Text style={styles.estadoApi}>Sincronizando datos...</Text> : null}
        <View style={styles.encabezado}>
          <Text style={styles.marca}>HOMEROOM</Text>
          <Text style={styles.titulo}>Administración académica</Text>
          <Text style={styles.subtitulo}>
            Organiza tu carrera, asignaturas y periodos académicos.
          </Text>
        </View>

        <PestanasAdministracion
          activa={seccionActiva}
          onSeleccionar={seleccionarSeccion}
          secciones={seccionesAdministracion}
        />

        <View style={styles.filaAcciones}>
          <View style={styles.busqueda}>
            <Text style={styles.iconoBusqueda}>⌕</Text>
            <TextInput
              accessibilityLabel={`Buscar ${seccionActiva.toLocaleLowerCase()}`}
              onChangeText={setBusqueda}
              placeholder={`Buscar ${seccionActiva.toLocaleLowerCase()}...`}
              placeholderTextColor={colores.textoSecundario}
              returnKeyType="search"
              style={styles.entradaBusqueda}
              value={busqueda}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: botonDeshabilitado }}
            disabled={botonDeshabilitado}
            onPress={() => abrirFormulario(registroUnicoCarrera ? carrera : null)}
            style={[styles.botonAgregar, botonDeshabilitado && styles.botonDeshabilitado]}
          >
            <Text style={styles.mas}>{registroUnicoCarrera ? '✎' : '+'}</Text>
            <Text style={styles.textoAgregar}>
              {registroUnicoCarrera ? 'Editar' : 'Agregar'}
            </Text>
          </Pressable>
        </View>

        {!carrera && seccionActiva !== 'Carreras' ? (
          <Text style={styles.avisoPrerequisito}>
            Registra tu carrera antes de agregar {seccionActiva.toLocaleLowerCase()}.
          </Text>
        ) : null}
        {seccionActiva === 'Periodos' &&
        carrera &&
        !asignaturas.some((asignatura) => asignatura.estado) ? (
          <Text style={styles.avisoPrerequisito}>
            Agrega al menos una asignatura activa antes de registrar un periodo.
          </Text>
        ) : null}

        <View style={styles.encabezadoLista}>
          <Text style={styles.tituloLista}>{seccionActiva}</Text>
          <Text style={styles.total}>{registrosFiltrados.length} registros</Text>
        </View>

        {registrosFiltrados.length > 0 ? (
          registrosFiltrados.map((registro) => (
            <TarjetaRegistro
              key={registro.id}
              onPress={() => setRegistroSeleccionado(registro)}
              registro={registro}
              seccion={seccionActiva}
            />
          ))
        ) : (
          <View style={styles.vacio}>
            <Text style={styles.iconoVacio}>⌕</Text>
            <Text style={styles.textoVacio}>
              {busqueda ? 'No encontramos registros' : 'Aún no hay registros'}
            </Text>
            <Text style={styles.detalleVacio}>{mensajeVacio}</Text>
          </View>
        )}

        <View style={styles.nota}>
          <Text style={styles.notaTexto}>
            Los registros se guardan en la API y se comparten con Matrícula y pensum.
          </Text>
        </View>
      </ScrollView>

      <NavegacionInferior />

      <ModalRegistro
        onClose={() => setRegistroSeleccionado(null)}
        onEditar={() => abrirFormulario(registroSeleccionado)}
        onEliminar={eliminarRegistro}
        registro={registroSeleccionado}
        seccion={seccionActiva}
      />
      <FormularioRegistro
        asignaturas={asignaturas.filter((asignatura) => asignatura.estado)}
        onClose={() => {
          setFormularioVisible(false);
          setRegistroEditar(null);
        }}
        onGuardar={guardarRegistro}
        registroEditar={registroEditar}
        seccion={seccionActiva}
        visible={formularioVisible}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colores.fondo,
    flex: 1,
  },
  contenido: {
    paddingBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  errorApi: { color: '#B54747', marginBottom: 10 },
  estadoApi: { color: colores.textoSecundario, marginBottom: 10 },
  encabezado: {
    marginBottom: 20,
  },
  marca: {
    color: colores.azul,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  titulo: {
    color: colores.texto,
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitulo: {
    color: colores.textoSecundario,
    fontSize: 13,
    marginTop: 5,
  },
  filaAcciones: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 9,
    marginBottom: 21,
  },
  busqueda: {
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    height: 46,
    paddingHorizontal: 12,
  },
  iconoBusqueda: {
    color: colores.textoSecundario,
    fontSize: 24,
    marginRight: 8,
  },
  entradaBusqueda: {
    color: colores.texto,
    flex: 1,
    fontSize: 13,
    paddingVertical: 8,
  },
  botonAgregar: {
    alignItems: 'center',
    backgroundColor: colores.azul,
    borderRadius: 14,
    flexDirection: 'row',
    height: 46,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  botonDeshabilitado: {
    opacity: 0.45,
  },
  mas: {
    color: colores.blanco,
    fontSize: 19,
    fontWeight: '500',
    marginRight: 5,
  },
  textoAgregar: {
    color: colores.blanco,
    fontSize: 12,
    fontWeight: '700',
  },
  avisoPrerequisito: {
    color: colores.textoSecundario,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 15,
    marginTop: -12,
  },
  encabezadoLista: {
    alignItems: 'baseline',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 11,
  },
  tituloLista: {
    color: colores.texto,
    fontSize: 17,
    fontWeight: '800',
  },
  total: {
    color: colores.textoSecundario,
    fontSize: 11,
  },
  vacio: {
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderColor: colores.borde,
    borderRadius: 17,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  iconoVacio: {
    color: colores.azul,
    fontSize: 28,
  },
  textoVacio: {
    color: colores.texto,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 7,
  },
  detalleVacio: {
    color: colores.textoSecundario,
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  nota: {
    backgroundColor: colores.azulClaro,
    borderRadius: 13,
    marginTop: 10,
    padding: 12,
  },
  notaTexto: {
    color: colores.azulOscuro,
    fontSize: 11,
    lineHeight: 16,
  },
});
