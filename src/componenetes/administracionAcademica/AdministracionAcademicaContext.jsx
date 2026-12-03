import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiCliente } from '../../configuracion/api';
import { useAutenticacion } from '../inicio-de-sesion/AutenticacionContext';

const AdministracionAcademicaContext = createContext(null);

function normalizarPeriodo(periodo, matriculas) {
  const asignaturaIds = matriculas
    .filter((matricula) => String(matricula.periodo) === String(periodo.id))
    .map((matricula) => String(matricula.asignatura_id));
  const nombrePeriodo = periodo.periodoquecursa || '';
  const numeroPeriodo = nombrePeriodo.toLocaleLowerCase().includes('tercer')
    ? 3
    : nombrePeriodo.toLocaleLowerCase().includes('segundo')
      ? 2
      : 1;
  return {
    ...periodo,
    numeroPeriodo,
    asignaturaIds,
  };
}

function obtenerMensajeError(error) {
  const respuesta = error.response?.data;
  const errores = respuesta?.errores || respuesta?.errors;
  const detalles = Array.isArray(errores)
    ? errores.map((detalle) => detalle.msg || detalle.message).filter(Boolean).join('\n')
    : '';

  return respuesta?.error || respuesta?.mensaje || detalles || error.message;
}

export function AdministracionAcademicaProvider({ children }) {
  const { usuarioActual } = useAutenticacion();
  const [carrera, setCarrera] = useState(null);
  const [asignaturas, setAsignaturas] = useState([]);
  const [periodos, setPeriodos] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [errorApi, setErrorApi] = useState('');
  const estudiante = usuarioActual?.estudiante;
  const carreraId = estudiante?.carreraId || estudiante?.carrera?.id;

  const refrescar = useCallback(async () => {
    setCargando(true);
    setErrorApi('');
    try {
      const [carrerasRespuesta, asignaturasRespuesta, periodosRespuesta, matriculasRespuesta] =
        await Promise.all([
          apiCliente.get('/carreras'),
          apiCliente.get('/asignaturas', { params: carreraId ? { carreraId } : {} }),
          apiCliente.get('/periodos/periodos'),
          apiCliente.get('/matriculas'),
        ]);
      const carreras = carrerasRespuesta.data;
      const todasAsignaturas = asignaturasRespuesta.data;
      const periodosApi = periodosRespuesta.data;
      const matriculasApi = matriculasRespuesta.data;
      const carreraUsuario = carreras.find(
        (item) => String(item.id) === String(carreraId),
      ) || estudiante?.carrera || null;
      const matriculasEstudiante = estudiante?.id
        ? matriculasApi.filter(
          (matricula) => String(matricula.estudiante_id) === String(estudiante.id),
        )
        : [];

      setCarrera(carreraUsuario);
      setAsignaturas(todasAsignaturas);
      setMatriculas(matriculasEstudiante);
      setPeriodos(periodosApi.map((periodo) => normalizarPeriodo(periodo, matriculasEstudiante)));
    } catch (error) {
      setErrorApi(error.response?.data?.error || error.message);
    } finally {
      setCargando(false);
    }
  }, [carreraId, estudiante?.carrera]);

  useEffect(() => {
    if (usuarioActual) refrescar();
  }, [usuarioActual, refrescar]);

  async function guardarCarrera(datos, id) {
    try {
      if (id) {
        await apiCliente.put(`/carreras/actualizar?id=${id}`, datos);
      } else {
        await apiCliente.post('/carreras/guardar', datos);
      }
      await refrescar();
      return null;
    } catch (error) {
      return error.response?.data?.error || error.message;
    }
  }

  async function guardarAsignatura(datos, id) {
    if (!carrera?.id) return 'Tu perfil no tiene una carrera asociada.';
    try {
      const cuerpo = { ...datos, carreraId: carrera.id };
      if (id) {
        await apiCliente.put(`/asignaturas/actualizar?id=${id}`, cuerpo);
      } else {
        await apiCliente.post('/asignaturas/guardar', cuerpo);
      }
      await refrescar();
      return null;
    } catch (error) {
      return error.response?.data?.error || error.message;
    }
  }

  async function guardarPeriodo(datos, id) {
    try {
      const cuerpo = {
        periodoquecursa: datos.periodoquecursa,
        año: String(datos['año']),
        fechainicio: datos.fechainicio,
        fechafin: datos.fechafin,
        estado: datos.estado,
      };
      let periodoGuardado;
      if (id) {
        const respuesta = await apiCliente.put(`/periodos/periodo/${id}`, cuerpo);
        periodoGuardado = respuesta.data;
      } else {
        const respuesta = await apiCliente.post('/periodos/periodo', cuerpo);
        periodoGuardado = respuesta.data;
      }

      if (estudiante?.id) {
        const inscripcionesActuales = matriculas.filter(
          (matricula) =>
            String(matricula.periodo) === String(periodoGuardado.id) &&
            String(matricula.estudiante_id) === String(estudiante.id),
        );
        const presentes = new Set(
          inscripcionesActuales.map((matricula) => String(matricula.asignatura_id)),
        );
        const nuevas = datos.asignaturaIds.filter((asignaturaId) => !presentes.has(String(asignaturaId)));
        await Promise.all(nuevas.map((asignaturaId) => apiCliente.post('/matriculas/guardar', {
          estudiante_id: estudiante.id,
          asignatura_id: Number(asignaturaId),
          periodo: String(periodoGuardado.id),
          estado: 'pendiente',
        })));
      }

      await refrescar();
      return null;
    } catch (error) {
      return obtenerMensajeError(error);
    }
  }

  async function agregarAsignaturaAlPeriodo(periodoId, asignaturaId, estado) {
    if (!estudiante?.id) return 'Completa primero el perfil de estudiante.';
    try {
      await apiCliente.post('/matriculas/guardar', {
        estudiante_id: estudiante.id,
        asignatura_id: Number(asignaturaId),
        periodo: String(periodoId),
        estado: estado === 'encurso' ? 'encurso' : estado,
      });
      await refrescar();
      return null;
    } catch (error) {
      return obtenerMensajeError(error);
    }
  }

  async function eliminarCarrera(id = carrera?.id) {
    if (!id) return 'No hay carrera seleccionada.';
    try {
      await apiCliente.delete(`/carreras/eliminar?id=${id}`);
      await refrescar();
      return null;
    } catch (error) {
      return error.response?.data?.error || error.message;
    }
  }

  async function eliminarAsignatura(id) {
    try {
      await apiCliente.delete(`/asignaturas/eliminar?id=${id}`);
      await refrescar();
      return null;
    } catch (error) {
      return error.response?.data?.error || error.message;
    }
  }

  async function eliminarPeriodo(id) {
    try {
      await apiCliente.delete(`/periodos/periodo/${id}`);
      await refrescar();
      return null;
    } catch (error) {
      return error.response?.data?.error || error.message;
    }
  }

  const valor = {
    carrera,
    asignaturas,
    periodos,
    matriculas,
    estudiante,
    cargando,
    errorApi,
    refrescar,
    guardarCarrera,
    guardarAsignatura,
    guardarPeriodo,
    agregarAsignaturaAlPeriodo,
    eliminarCarrera,
    eliminarAsignatura,
    eliminarPeriodo,
  };

  return (
    <AdministracionAcademicaContext.Provider value={valor}>
      {children}
    </AdministracionAcademicaContext.Provider>
  );
}

export function useAdministracionAcademica() {
  const contexto = useContext(AdministracionAcademicaContext);
  if (!contexto) {
    throw new Error(
      'useAdministracionAcademica debe usarse dentro de AdministracionAcademicaProvider.',
    );
  }
  return contexto;
}
