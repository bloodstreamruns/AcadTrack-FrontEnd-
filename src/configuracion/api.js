import axios from 'axios';
import { Platform } from 'react-native';

export function obtenerURLApi() {
  const configurada = process.env.EXPO_PUBLIC_API_URL;
  if (configurada) return configurada.replace(/\/$/, '');
  if (Platform.OS === 'android') return 'http://10.0.2.2:3001/api';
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
  try {
    if (token) setAuthToken(token);
    const respuesta = await apiCliente.request({
      url: ruta,
      method: opciones.method || 'GET',
      data: opciones.body ?? opciones.data,
      params: opciones.params,
      headers: opciones.headers,
    });
    return respuesta.data;
  } catch (error) {
    const datos = error.response?.data;
    const mensajeValidacion = datos?.errors?.map((item) => item.msg).join('\n')
      || datos?.errores?.map((item) => item.msg).join('\n');
    const errorSolicitud = new Error(
      datos?.error || datos?.mensaje || mensajeValidacion || error.message
      || 'No se pudo comunicar con la API',
    );
    errorSolicitud.status = error.response?.status;
    errorSolicitud.data = datos;
    throw errorSolicitud;
  }
}
