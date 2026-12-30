import axios from 'axios';
import ResponseCurlException from '../exception/response-curl-exception';

/**
 * Ejecuta una request HTTP a SUNAT y normaliza los errores de axios
 * a ResponseCurlException para que sean manejados por el filtro global.
 */
export async function executeSunatRequest<T>(
  request: () => Promise<T>,
): Promise<T> {
  try {
    return await request();
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status ?? 0;
      const data = err.response?.data;

      const detalles = data?.errors
        ?.map((error) => `[${error.cod}] ${error.msg}`)
        .join('; ');

      const mensaje = detalles
        ? `${data?.msg ?? err.message}. ${detalles}`
        : data?.msg ?? data?.error_description ?? err.message ?? 'Error de conexión con SUNAT';

      throw new ResponseCurlException(
        String(data?.cod ?? status),
        mensaje,
      );
    }

    throw new ResponseCurlException(
      '0',
      err instanceof Error ? err.message : 'Error inesperado',
    );
  }
}
