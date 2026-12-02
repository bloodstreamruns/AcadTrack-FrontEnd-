export const ASIGNATURAS_DISPONIBLES = [
  { id: '1', nombre: 'Portales Web II' },
  { id: '2', nombre: 'Ingeniería de Software' },
  { id: '3', nombre: 'Gestión de Calidad Total' },
  { id: '4', nombre: 'Gobernanza de TI' },
];

export const PERIODOS_DISPONIBLES = [
  { id: '2026-1', nombre: 'I Periodo 2026' },
  { id: '2026-2', nombre: 'II Periodo 2026' },
  { id: '2026-3', nombre: 'III Periodo 2026' },
];

export const TIPOS_EVALUACION = [
  'Examen',
  'Prueba',
  'Tarea',
  'Proyecto',
  'Practica',
  'Exposicion',
  'Participacion',
  'Otro',
];

export const CALIFICACIONES_INICIALES = [
  {
    id: 'cal-1',
    nombreEvaluacion: 'Primer Parcial API REST',
    tipoEvaluacion: 'Examen Parcial',
    asignaturaId: '1',
    asignaturaNombre: 'Portales Web II',
    periodoId: '2026-3',
    periodoNombre: 'III Periodo 2026',
    notaObtenida: 23,
    notaMaxima: 25,
    fecha: '2026-10-15',
    observaciones: 'Buen manejo de validaciones y rutas.',
  },
  {
    id: 'cal-2',
    nombreEvaluacion: 'Diagramas de Arquitectura',
    tipoEvaluacion: 'Proyecto',
    asignaturaId: '2',
    asignaturaNombre: 'Ingeniería de Software',
    periodoId: '2026-3',
    periodoNombre: 'III Periodo 2026',
    notaObtenida: 18,
    notaMaxima: 20,
    fecha: '2026-10-28',
    observaciones: 'Faltó detallar un caso de uso secundario.',
  },
  {
    id: 'cal-3',
    nombreEvaluacion: 'Análisis Costos de Calidad',
    tipoEvaluacion: 'Tarea / Laboratorio',
    asignaturaId: '3',
    asignaturaNombre: 'Gestión de Calidad Total',
    periodoId: '2026-2',
    periodoNombre: 'II Periodo 2026',
    notaObtenida: 14,
    notaMaxima: 15,
    fecha: '2026-07-12',
    observaciones: 'Excelente clasificación de fallos internos.',
  },
];