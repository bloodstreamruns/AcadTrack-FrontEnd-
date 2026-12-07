import axios from 'axios';
import { Platform } from 'react-native';

export function obtenerURLApi() {
  const configurada = process.env.EXPO_PUBLIC_API_URL;
  if (configurada) return configurada.replace(/\/$/, '');
  if (Platform.OS === 'android') return 'http://10.182.41.214:3001/api';
  return 'http://localhost:3001/api';
}

export const API_URL = obtenerURLApi();
export const BASE_URL = API_URL;

const crearCliente = () => axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

export const apiCliente = crearCliente();
export const apiClienteArchivos = crearCliente();

const camposSensibles = /(correo|email|usuario|password|contrasena|pin|token|identidad|cuenta|nombre|apellido)/i;

function ocultarDatosSensibles(mensaje, cuerpo) {
  let mensajeSeguro = String(mensaje);
  let datos = cuerpo;

  if (typeof datos === 'string') {
    try {
      datos = JSON.parse(datos);
    } catch {
      datos = null;
    }
  }

  function ocultarCamposSensibles(valor, campo = '') {
    if (camposSensibles.test(campo)) {
      if (typeof valor === 'string' || typeof valor === 'number') {
        const dato = String(valor);
        if (dato.length >= 3) {
          mensajeSeguro = mensajeSeguro.split(dato).join('[dato oculto]');
        }
      }
      return;
    }

    if (Array.isArray(valor)) {
      valor.forEach((elemento) => ocultarCamposSensibles(elemento, campo));
    } else if (valor && typeof valor === 'object') {
      Object.entries(valor).forEach(([clave, elemento]) => {
        ocultarCamposSensibles(elemento, clave);
      });
    }
  }

  ocultarCamposSensibles(datos);
  return mensajeSeguro
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[correo oculto]')
    .replace(/\b\d{6}\b/g, '[PIN oculto]')
    .replace(/Bearer\s+\S+/gi, 'Bearer [token oculto]');
}

export function setAuthToken(token) {
  const clientes = [apiCliente, apiClienteArchivos];
  if (token) {
    const header = `Bearer ${token}`;
    clientes.forEach((cliente) => {
      cliente.defaults.headers.common.Authorization = header;
    });
    return;
  }
  clientes.forEach((cliente) => {
    delete cliente.defaults.headers.common.Authorization;
  });
}

export async function solicitudApi(ruta, opciones = {}, token) {
  const metodo = opciones.method || 'GET';
  const esAutenticacion = typeof ruta === 'string'
    && ruta.startsWith('/autenticacion/');

  if (esAutenticacion) {
    console.info(`[Autenticación] Enviando ${metodo} ${ruta}.`);
  }

  try {
    if (token) setAuthToken(token);
    const respuesta = await apiCliente.request({
      url: ruta,
      method: metodo,
      data: opciones.body ?? opciones.data,
      params: opciones.params,
      headers: opciones.headers,
    });

    if (esAutenticacion) {
      console.info(`[Autenticación] ${metodo} ${ruta}: respuesta HTTP ${respuesta.status}.`);
    }

    return respuesta.data;
  } catch (error) {
    const datos = error.response?.data;
    const mensajeValidacion = datos?.errors?.map((item) => item.msg).join('\n')
      || datos?.errores?.map((item) => item.msg).join('\n');
    const mensajeConexion = !error.response
      ? `No se pudo conectar con ${API_URL}. Verifica que el backend esté iniciado y que la URL sea accesible desde este dispositivo; si usas la app en un navegador, comprueba también CORS.`
      : '';
    const errorSolicitud = new Error(
      datos?.error || datos?.mensaje || mensajeValidacion || mensajeConexion || error.message
      || 'No se pudo comunicar con la API',
    );
    errorSolicitud.status = error.response?.status;
    errorSolicitud.data = datos;

    if (esAutenticacion) {
      const estado = error.response?.status
        ? `HTTP ${error.response.status}`
        : 'sin respuesta del servidor';
      const detalle = error.response
        ? ocultarDatosSensibles(errorSolicitud.message, opciones.body ?? opciones.data)
        : 'No hubo respuesta de red. Verifica la conexión y la URL de la API.';
      console.error(`[Autenticación] Falló ${metodo} ${ruta} (${estado}): ${detalle}`);
    }

    throw errorSolicitud;
  }
}
