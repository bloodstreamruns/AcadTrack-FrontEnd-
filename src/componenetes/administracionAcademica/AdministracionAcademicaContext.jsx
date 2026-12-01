import React, { createContext, useContext, useState } from 'react';

const AdministracionAcademicaContext = createContext(null);

function normalizarCodigo(codigo) {
  return codigo.trim().toLocaleUpperCase();
}

export function AdministracionAcademicaProvider({ children }) {
  const [carrera, setCarrera] = useState(null);
  const [asignaturas, setAsignaturas] = useState([]);
  const [periodos, setPeriodos] = useState([]);
  const [matriculas, setMatriculas] = useState([]);

  function guardarCarrera(datos, carreraId) {
    if (carrera && carrera.id !== carreraId) {
      return 'Solo puedes registrar una carrera para tu cuenta.';
    }

    if (carrera && carrera.id === carreraId) {
      setCarrera({ ...carrera, ...datos });
      return null;
    }

    if (carrera) {
      return 'Ya existe una carrera registrada en esta cuenta.';
    }

    setCarrera({ id: 1, ...datos, estado: true });
    return null;
  }

  function guardarAsignatura(datos, asignaturaId) {
    if (!carrera) {
      return 'Primero registra tu carrera.';
    }

    const codigo = normalizarCodigo(datos.codigo);
    const codigoDuplicado = asignaturas.some(
      (asignatura) =>
        asignatura.id !== asignaturaId &&
        normalizarCodigo(asignatura.codigo) === codigo,
    );

    if (codigoDuplicado) {
      return 'Ya existe una asignatura con ese código.';
    }

    if (asignaturaId) {
      setAsignaturas((actuales) =>
        actuales.map((asignatura) =>
          asignatura.id === asignaturaId
            ? { ...asignatura, ...datos, carreraId: carrera.id }
            : asignatura,
        ),
      );
      return null;
    }

    const id = `asig-${codigo.replace(/[^A-Z0-9_-]/g, '-')}`;
    setAsignaturas((actuales) => [
      ...actuales,
      { id, ...datos, carreraId: carrera.id },
    ]);
    return null;
  }

  function guardarPeriodo(datos, periodoId) {
    if (!carrera) {
      return 'Primero registra tu carrera.';
    }

    const existente = periodos.find(
      (periodo) =>
        periodo.id !== periodoId &&
        periodo['año'] === datos['año'] &&
        periodo.periodoquecursa === datos.periodoquecursa,
    );

    if (existente) {
      return 'Ese periodo ya está registrado para el año seleccionado.';
    }

    const asignaturasValidas = datos.asignaturaIds.every((id) =>
      asignaturas.some((asignatura) => asignatura.id === id && asignatura.estado),
    );

    if (!asignaturasValidas) {
      return 'Selecciona asignaturas activas de tu carrera.';
    }

    const id = periodoId || `${datos['año']}-P${datos.numeroPeriodo}`;
    const nuevoPeriodo = { ...datos, id };

    setPeriodos((actuales) =>
      periodoId
        ? actuales.map((periodo) => (periodo.id === periodoId ? nuevoPeriodo : periodo))
        : [...actuales, nuevoPeriodo],
    );
    setMatriculas((actuales) => {
      const seleccionadas = new Set(datos.asignaturaIds);
      const delPeriodo = actuales.filter((matricula) => matricula.periodo === id);
      const conservadas = delPeriodo.filter((matricula) =>
        seleccionadas.has(String(matricula.asignatura_id)),
      );
      const yaAsignadas = new Set(
        conservadas.map((matricula) => String(matricula.asignatura_id)),
      );
      const nuevas = datos.asignaturaIds
        .filter((asignaturaId) => !yaAsignadas.has(asignaturaId))
        .map((asignaturaId) => ({
          id: `${id}-${asignaturaId}`,
          estudiante_id: 1,
          asignatura_id: asignaturaId,
          periodo: id,
          estado: 'encurso',
        }));

      return [
        ...actuales.filter((matricula) => matricula.periodo !== id),
        ...conservadas,
        ...nuevas,
      ];
    });
    return null;
  }

  function agregarAsignaturaAlPeriodo(periodoId, asignaturaId, estado) {
    if (
      matriculas.some(
        (matricula) =>
          matricula.periodo === periodoId &&
          String(matricula.asignatura_id) === String(asignaturaId),
      )
    ) {
      return 'La asignatura ya está en la matrícula de este periodo.';
    }

    const periodoExiste = periodos.some((periodo) => periodo.id === periodoId);
    const asignaturaExiste = asignaturas.some(
      (asignatura) => String(asignatura.id) === String(asignaturaId),
    );

    if (!periodoExiste || !asignaturaExiste) {
      return 'Selecciona un periodo y una asignatura válidos.';
    }

    setMatriculas((actuales) => [
      ...actuales,
      {
        id: `${periodoId}-${asignaturaId}`,
        estudiante_id: 1,
        asignatura_id: asignaturaId,
        periodo: periodoId,
        estado,
      },
    ]);
    setPeriodos((actuales) =>
      actuales.map((periodo) =>
        periodo.id === periodoId
          ? {
              ...periodo,
              asignaturaIds: [...periodo.asignaturaIds, asignaturaId],
            }
          : periodo,
      ),
    );
    return null;
  }

  function eliminarCarrera() {
    if (carrera) {
      return 'No se puede eliminar la carrera porque está vinculada a tu perfil de estudiante.';
    }
    return null;
  }

  function eliminarAsignatura(asignaturaId) {
    const estaMatriculada = matriculas.some(
      (matricula) => String(matricula.asignatura_id) === String(asignaturaId),
    );
    if (estaMatriculada) {
      return 'No se puede eliminar una asignatura que ya está vinculada a un periodo.';
    }

    setAsignaturas((actuales) =>
      actuales.filter((asignatura) => asignatura.id !== asignaturaId),
    );
    return null;
  }

  function eliminarPeriodo(periodoId) {
    setPeriodos((actuales) => actuales.filter((periodo) => periodo.id !== periodoId));
    setMatriculas((actuales) =>
      actuales.filter((matricula) => matricula.periodo !== periodoId),
    );
    return null;
  }

  const valor = {
    carrera,
    asignaturas,
    periodos,
    matriculas,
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
