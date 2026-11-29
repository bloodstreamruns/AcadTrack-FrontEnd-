export const ASIGNATURAS_ESTUDIO = [
  { id: '1', nombre: 'Portales Web II' },
  { id: '2', nombre: 'Ingeniería de Software' },
  { id: '3', nombre: 'Gestión de Calidad Total' },
  { id: '4', nombre: 'Gobernanza de TI' },
];

export const TIPOS_DOCUMENTO_PERMITIDOS = ['PDF', 'Word', 'PowerPoint'];

export const TAMANO_MAXIMO_MB = 15;

export const MATERIALES_INICIALES = [
  {
    id: 'mat-1',
    categoria: 'apunte', // 'apunte' | 'archivo'
    titulo: 'Resumen de Autenticación con JWT y Passport',
    contenido:
      'Pasos clave para configurar estrategias locales y validación de tokens Bearer en Express.js.',
    fecha: '2026-11-10',
    asignaturaId: '1',
    asignaturaNombre: 'Portales Web II',
  },
  {
    id: 'mat-2',
    categoria: 'archivo',
    nombre: 'Guía ISO 27001 e ISO 42001.pdf',
    tipoDocumento: 'PDF',
    nombreArchivo: 'guia_iso_27001_42001.pdf',
    tamanoMB: 4.2,
    fecha: '2026-11-18',
    asignaturaId: '4',
    asignaturaNombre: 'Gobernanza de TI',
  },
  {
    id: 'mat-3',
    categoria: 'archivo',
    nombre: 'Presentación Principios TQM',
    tipoDocumento: 'PowerPoint',
    nombreArchivo: 'principios_tqm.pptx',
    tamanoMB: 8.5,
    fecha: '2026-11-22',
    asignaturaId: '3',
    asignaturaNombre: 'Gestión de Calidad Total',
  },
];