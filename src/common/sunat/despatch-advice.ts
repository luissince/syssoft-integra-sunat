import axios from 'axios';
import { XMLParser } from 'fast-xml-parser';
import ResponseCurlException from '../exception/response-curl-exception';
import * as AdmZipNS from 'adm-zip';
const AdmZip = (AdmZipNS as any).default || AdmZipNS;

const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    removeNSPrefix: true,
    parseTagValue: false,
    trimValues: true,
});

interface EnvioGuiaData {
    archivo: {
        nomArchivo: string;
        arcGreZip: string;
        hashZip: string;
    };
}

/**
 * Envía el ZIP de la guía de remisión a SUNAT (API REST).
 * Equivalente a sendDocumentDespatchAdvice() en PHP.
 */
export async function sendDocumentDespatchAdvice(
    token: string,
    uri: string,
    tipoEnvio: boolean,
    data: EnvioGuiaData,
): Promise<any> {

    const url = tipoEnvio === false
        ? `https://gre-test.nubefact.com/v1/contribuyente/gem/comprobantes/${uri}`
        : `https://api-cpe.sunat.gob.pe/v1/contribuyente/gem/comprobantes/${uri}`;

    try {
        const response = await axios.post(url, data, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": 'application/json',
                'Content-Type': 'application/json',
            },
            timeout: 60000,
        });

        return {
            state: true,
            accept: true,
            code: "",
            description: "La Guía de remisión se envió correctamente, estado en proceso. Verifique nuevamente en unos minutos.",
            update: {
                xmlSunat: "",
                xmlDescripcion: "La Guía de remisión se envió correctamente, estado en proceso. Verifique nuevamente en unos minutos.",
                numeroTicketSunat: response.data.numTicket
            }
        };
    } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
            console.log(err)
            const status = err.response?.status ?? 0;
            const data = err.response?.data;

            const detalles = data?.errors
                ?.map((error) => `[${error.cod}] ${error.msg}`)
                .join('; ');

            const mensaje = detalles
                ? `${data?.msg ?? err.message}. ${detalles}`
                : data?.msg ?? err.message ?? 'Error de conexión con SUNAT';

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

/**
  * Consulta el estado del envío y obtiene el CDR.
  * Equivalente a getStatusDespatchArchive() en PHP.
  */
export async function getStatusDespatchArchive(
    token: string,
    ticket: string,
    tipoEnvio: boolean,
): Promise<any> {
    // 1. URL
    const url = tipoEnvio === false
        ? `https://gre-test.nubefact.com/v1/contribuyente/gem/comprobantes/envios/${ticket}`
        : `https://api-cpe.sunat.gob.pe/v1/contribuyente/gem/comprobantes/envios/${ticket}`;

    // 2. Request
    try {
        const response = await axios.get(url, {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json',
            },
            timeout: 30000,
        });

        if (response.data.codRespuesta === "98") {
            return {
                state: false,
                accept: true,
                code: "",
                description: "El proceso de envío, consulte nuevamente en unos minutos.",
                update: {
                    xmlSunat: "",
                    xmlDescripcion: "El proceso de envío, consulte nuevamente en unos minutos.",
                }
            }
        }

        if (response.data.codRespuesta === "99") {
            const code = response.data?.error?.numError;
            const description = response.data?.error?.desError;

            return {
                state: false,
                accept: true,
                code: code,
                description: description ?? "Error SUNAT",
                update: {
                    xmlSunat: code === "1033" || code === "200" ? "0" : code,
                    xmlDescripcion: description ?? "Error SUNAT",
                }
            }
        }

        const cdrZipBuffer = Buffer.from(response.data.arcCdr, 'base64')
        if (cdrZipBuffer.length === 0) {
            throw new Error('CDR vacío en la respuesta de SUNAT');
        }

        const zip = new AdmZip(cdrZipBuffer);
        const entry = zip.getEntries().find((e) => e.entryName.endsWith('.xml'));
        if (!entry) {
            throw new Error('No se pudo extraer el archivo zip.');
        }

        const cdrXml = entry.getData().toString('utf8');

        const doc = parser.parse(cdrXml);

        const docResp =
            doc?.ApplicationResponse?.DocumentResponse?.Response ??
            null;

        const docRefe =
            doc?.ApplicationResponse?.DocumentResponse?.DocumentReference ??
            null;

        if (!docResp) throw new Error('No se encontró respuesta en el CDR');

        if (!docRefe) throw new Error('No se encontró referencia en el CDR');

        return {
            state: true,
            accept: true,
            code: docResp.ResponseCode,
            description: docResp.Description,
            update: {
                xmlSunat: docResp.ResponseCode,
                xmlDescripcion: docResp.Description,
                codigoHash: docRefe.DocumentDescription,
            }
        };
    } catch (err) {
        if (axios.isAxiosError(err)) {
            const status = err.response?.status ?? 0;
            const data = err.response?.data;

            const detalles = data?.errors
                ?.map((error) => `[${error.cod}] ${error.msg}`)
                .join('; ');

            const mensaje = detalles
                ? `${data?.msg ?? err.message}. ${detalles}`
                : data?.msg ?? err.message ?? 'Error de conexión con SUNAT';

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