// Muestras locales para construir las pantallas sin depender de la API.
export const periodosDemostracion = [
  { id: '2026-2', periodoquecursa: 'Segundo semestre', 'año': '2026' },
  { id: '2026-1', periodoquecursa: 'Primer semestre', 'año': '2026' },
];

export const asignaturasDemostracion = [
  { id: 1, codigo: 'IS-101', nombre: 'Introducción a la programación', unidadesValorativas: 4, carreraId: 1 },
  { id: 2, codigo: 'IS-102', nombre: 'Matemática discreta', unidadesValorativas: 4, carreraId: 1 },
  { id: 3, codigo: 'IS-201', nombre: 'Estructuras de datos', unidadesValorativas: 4, carreraId: 1 },
  { id: 4, codigo: 'IS-202', nombre: 'Bases de datos I', unidadesValorativas: 4, carreraId: 1 },
  { id: 5, codigo: 'IS-301', nombre: 'Ingeniería de software', unidadesValorativas: 4, carreraId: 1 },
  { id: 6, codigo: 'IS-302', nombre: 'Redes de computadoras', unidadesValorativas: 3, carreraId: 1 },
];

export const matriculasDemostracion = [
  { id: 1, estudiante_id: 1, asignatura_id: 3, periodo: '2026-2', estado: 'encurso' },
  { id: 2, estudiante_id: 1, asignatura_id: 4, periodo: '2026-2', estado: 'pendiente' },
  { id: 3, estudiante_id: 1, asignatura_id: 1, periodo: '2026-1', estado: 'aprobada' },
  { id: 4, estudiante_id: 1, asignatura_id: 2, periodo: '2026-1', estado: 'reprobada' },
];

export const calificacionesDemostracion = [
  { id: 1, asignaturaId: 3, nombre: 'Parcial I', valor: 86, valorMaximo: 100 },
  { id: 2, asignaturaId: 4, nombre: 'Proyecto', valor: 92, valorMaximo: 100 },
  { id: 3, asignaturaId: 1, nombre: 'Nota final', valor: 89, valorMaximo: 100 },
];

export const eventosDemostracion = [
  {
    id: 1,
    titulo: 'Tutoría de estructuras de datos',
    tipo: 'Tutoría',
    fechaInicio: fechaRelativa(1, '15:00'),
    fechaFin: null,
    descripcion: 'Repaso de árboles y recorridos.',
    lugar: 'Laboratorio 2',
    asignaturaId: 3,
    estado: 'Pendiente',
    recordatorios: [{ minutosAntes: 30 }],
  },
  {
    id: 2,
    titulo: 'Entrega de proyecto de bases de datos',
    tipo: 'Fecha importante',
    fechaInicio: fechaRelativa(3, '23:59'),
    fechaFin: null,
    descripcion: '',
    lugar: '',
    asignaturaId: 4,
    estado: 'Pendiente',
    recordatorios: [{ minutosAntes: 1440 }],
  },
  {
    id: 3,
    titulo: 'Reunión de equipo',
    tipo: 'Reunión académica',
    fechaInicio: fechaRelativa(6, '10:00'),
    fechaFin: null,
    descripcion: '',
    lugar: 'Biblioteca',
    asignaturaId: null,
    estado: 'Pendiente',
    recordatorios: [],
  },
];

export const metasDemostracion = [
  {
    id: 1,
    titulo: 'Completar ejercicios de estructuras',
    fechaInicio: fechaRelativa(0),
    fechaLimite: fechaRelativa(18),
    valorObjetivo: 20,
    valorActual: 12,
    unidad: 'ejercicios',
    asignaturaId: 3,
    estado: 'En progreso',
  },
  {
    id: 2,
    titulo: 'Estudiar para el parcial de bases de datos',
    fechaInicio: fechaRelativa(0),
    fechaLimite: fechaRelativa(10),
    valorObjetivo: 8,
    valorActual: 3,
    unidad: 'horas',
    asignaturaId: 4,
    estado: 'En progreso',
  },
  {
    id: 3,
    titulo: 'Entregar informe de laboratorio',
    fechaInicio: fechaRelativa(0),
    fechaLimite: fechaRelativa(7),
    valorObjetivo: 1,
    valorActual: 1,
    unidad: 'entrega',
    asignaturaId: null,
    estado: 'Cumplida',
  },
];

function fechaRelativa(dias, hora = '00:00') {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  const yyyy = fecha.getFullYear();
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const dd = String(fecha.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hora}:00`;
}
