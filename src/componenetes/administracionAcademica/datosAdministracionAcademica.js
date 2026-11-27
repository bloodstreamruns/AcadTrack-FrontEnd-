export const seccionesAdministracion = ['Carreras', 'Asignaturas', 'Periodos'];

export const registrosPorSeccion = {
  Carreras: [
    {
      codigo: 'ING-SIS',
      nombre: 'Ingeniería en Sistemas',
      resumen: 'Licenciatura',
      campos: [
        { etiqueta: 'Código', valor: 'ING-SIS' },
        { etiqueta: 'Nombre', valor: 'Ingeniería en Sistemas' },
        {
          etiqueta: 'Descripción',
          valor: 'Formación en desarrollo, infraestructura y gestión tecnológica.',
        },
        { etiqueta: 'Grado', valor: 'Licenciatura' },
      ],
    },
    {
      codigo: 'ADM-EMP',
      nombre: 'Administración de Empresas',
      resumen: 'Licenciatura',
      campos: [
        { etiqueta: 'Código', valor: 'ADM-EMP' },
        { etiqueta: 'Nombre', valor: 'Administración de Empresas' },
        {
          etiqueta: 'Descripción',
          valor: 'Formación en gestión, organización y dirección empresarial.',
        },
        { etiqueta: 'Grado', valor: 'Licenciatura' },
      ],
    },
    {
      codigo: 'PSI-GEN',
      nombre: 'Psicología',
      resumen: 'Licenciatura',
      campos: [
        { etiqueta: 'Código', valor: 'PSI-GEN' },
        { etiqueta: 'Nombre', valor: 'Psicología' },
        {
          etiqueta: 'Descripción',
          valor: 'Estudio del comportamiento y los procesos mentales.',
        },
        { etiqueta: 'Grado', valor: 'Licenciatura' },
      ],
    },
  ],
  Asignaturas: [
    {
      codigo: 'SIS-101',
      nombre: 'Introducción a la programación',
      resumen: '5 unidades valorativas',
      campos: [
        { etiqueta: 'Código', valor: 'SIS-101' },
        { etiqueta: 'Nombre', valor: 'Introducción a la programación' },
        { etiqueta: 'Unidades valorativas', valor: '5' },
        {
          etiqueta: 'Descripción',
          valor: 'Fundamentos de lógica, algoritmos y programación.',
        },
        { etiqueta: 'Carrera', valor: 'Ingeniería en Sistemas' },
      ],
    },
    {
      codigo: 'MAT-201',
      nombre: 'Matemática aplicada',
      resumen: '4 unidades valorativas',
      campos: [
        { etiqueta: 'Código', valor: 'MAT-201' },
        { etiqueta: 'Nombre', valor: 'Matemática aplicada' },
        { etiqueta: 'Unidades valorativas', valor: '4' },
        {
          etiqueta: 'Descripción',
          valor: 'Herramientas matemáticas para la solución de problemas.',
        },
        { etiqueta: 'Carrera', valor: 'Ingeniería en Sistemas' },
      ],
    },
    {
      codigo: 'ADM-110',
      nombre: 'Fundamentos de administración',
      resumen: '3 unidades valorativas',
      campos: [
        { etiqueta: 'Código', valor: 'ADM-110' },
        { etiqueta: 'Nombre', valor: 'Fundamentos de administración' },
        { etiqueta: 'Unidades valorativas', valor: '3' },
        {
          etiqueta: 'Descripción',
          valor: 'Principios de organización y gestión administrativa.',
        },
        { etiqueta: 'Carrera', valor: 'Administración de Empresas' },
      ],
    },
  ],
  Periodos: [
    {
      codigo: '2026-P3',
      nombre: 'Tercer periodo',
      resumen: '2026 · En curso',
      campos: [
        { etiqueta: 'Nombre', valor: 'Tercer periodo' },
        { etiqueta: 'Año', valor: '2026' },
        { etiqueta: 'Fecha de inicio', valor: '1 de septiembre de 2026' },
        { etiqueta: 'Fecha de finalización', valor: '19 de diciembre de 2026' },
        { etiqueta: 'Estado', valor: 'En curso' },
      ],
      activo: true,
    },
    {
      codigo: '2025-P3',
      nombre: 'Tercer periodo',
      resumen: '2025 · Finalizado',
      campos: [
        { etiqueta: 'Nombre', valor: 'Tercer periodo' },
        { etiqueta: 'Año', valor: '2025' },
        { etiqueta: 'Fecha de inicio', valor: '1 de septiembre de 2025' },
        { etiqueta: 'Fecha de finalización', valor: '19 de diciembre de 2025' },
        { etiqueta: 'Estado', valor: 'Finalizado' },
      ],
    },
  ],
};
