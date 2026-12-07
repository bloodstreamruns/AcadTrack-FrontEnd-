import * as FileSystem from 'expo-file-system/legacy';

function obtenerCarpetaUsuario(usuarioId) {
  if (!FileSystem.documentDirectory) {
    throw new Error('El almacenamiento local de documentos no está disponible.');
  }

  const identificador = String(usuarioId ?? '').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  if (!identificador) {
    throw new Error('No se pudo identificar la cuenta para guardar los materiales.');
  }

  return `${FileSystem.documentDirectory}materiales-estudio/${identificador}/`;
}

async function prepararCarpeta(carpeta) {
  const informacion = await FileSystem.getInfoAsync(carpeta);
  if (!informacion.exists) {
    await FileSystem.makeDirectoryAsync(carpeta, { intermediates: true });
  }
}

async function leerIndice(rutaIndice) {
  const informacion = await FileSystem.getInfoAsync(rutaIndice);
  if (!informacion.exists) return [];

  const contenido = await FileSystem.readAsStringAsync(rutaIndice);
  let materiales;
  try {
    materiales = JSON.parse(contenido);
  } catch {
    throw new Error('No se pudieron leer los materiales guardados en este dispositivo.');
  }

  if (!Array.isArray(materiales)) {
    throw new Error('El archivo local de materiales tiene un formato inválido.');
  }

  return materiales;
}

export async function cargarMaterialesLocales(usuarioId) {
  const carpeta = obtenerCarpetaUsuario(usuarioId);
  await prepararCarpeta(carpeta);
  return leerIndice(`${carpeta}materiales.json`);
}

export async function guardarMaterialLocal(usuarioId, nuevoMaterial) {
  const carpeta = obtenerCarpetaUsuario(usuarioId);
  await prepararCarpeta(carpeta);

  const rutaIndice = `${carpeta}materiales.json`;
  const materiales = await leerIndice(rutaIndice);
  const id = `local-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  let material;

  if (nuevoMaterial.categoria === 'archivo') {
    const archivo = nuevoMaterial.archivo;
    if (!archivo?.uri || !archivo.name) {
      throw new Error('No se encontró el archivo seleccionado para guardar.');
    }

    const extension = archivo.name.split('.').pop().toLowerCase();
    const extensionSegura = /^[a-z0-9]{1,10}$/.test(extension) ? extension : 'archivo';
    const rutaLocal = `${carpeta}${id}.${extensionSegura}`;

    await FileSystem.copyAsync({ from: archivo.uri, to: rutaLocal });
    material = {
      id,
      categoria: 'archivo',
      nombre: nuevoMaterial.nombre,
      nombreArchivo: archivo.name,
      tipoDocumento: nuevoMaterial.tipoDocumento,
      tamanoMB: nuevoMaterial.tamanoMB,
      asignaturaId: nuevoMaterial.asignaturaId,
      asignaturaNombre: nuevoMaterial.asignaturaNombre,
      fecha: nuevoMaterial.fecha,
      fechaSubida: nuevoMaterial.fecha,
      rutaLocal,
      esLocal: true,
    };

    try {
      await FileSystem.writeAsStringAsync(
        rutaIndice,
        JSON.stringify([material, ...materiales]),
      );
    } catch (error) {
      await FileSystem.deleteAsync(rutaLocal, { idempotent: true });
      throw error;
    }

    return material;
  }

  material = {
    id,
    categoria: 'apunte',
    titulo: nuevoMaterial.titulo,
    contenido: nuevoMaterial.contenido,
    fecha: nuevoMaterial.fecha,
    asignaturaId: nuevoMaterial.asignaturaId,
    asignaturaNombre: nuevoMaterial.asignaturaNombre,
    esLocal: true,
  };
  await FileSystem.writeAsStringAsync(
    rutaIndice,
    JSON.stringify([material, ...materiales]),
  );
  return material;
}

export async function eliminarMaterialLocal(usuarioId, materialId) {
  const carpeta = obtenerCarpetaUsuario(usuarioId);
  const rutaIndice = `${carpeta}materiales.json`;
  const materiales = await leerIndice(rutaIndice);
  const material = materiales.find((item) => item.id === materialId);
  const restantes = materiales.filter((item) => item.id !== materialId);

  await FileSystem.writeAsStringAsync(rutaIndice, JSON.stringify(restantes));

  if (material?.rutaLocal?.startsWith(carpeta)) {
    await FileSystem.deleteAsync(material.rutaLocal, { idempotent: true });
  }
}
