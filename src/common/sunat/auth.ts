import axios from 'axios';
import { executeSunatRequest } from './sunat-request';

export interface CredencialesSunat {
    IdApiSunat: string;
    ClaveApiSunat: string;
    NumeroDocumento: string;
    UsuarioSol: string;
    ClaveSol: string;
}

/**
 * Obtiene el token OAuth2 de SUNAT (o Nubefact en pruebas).
 * Equivalente a getTokenApiSunat() en PHP.
 */
export async function getTokenApiSunat(
    credenciales: CredencialesSunat,
    tipoEnvio: boolean,
): Promise<string> {
    // 1. URL según entorno
    const url = tipoEnvio === false
        ? `https://gre-test.nubefact.com/v1/clientessol/${credenciales.IdApiSunat}/oauth2/token`
        : `https://api-seguridad.sunat.gob.pe/v1/clientessol/${credenciales.IdApiSunat}/oauth2/token`;

    // 2. Body form-urlencoded (equivalente a Http::asForm())
    const params = new URLSearchParams({
        grant_type: 'password',
        scope: 'https://api-cpe.sunat.gob.pe',
        client_id: credenciales.IdApiSunat.trim(),
        client_secret: credenciales.ClaveApiSunat.trim(),
        username: credenciales.NumeroDocumento.trim() + credenciales.UsuarioSol.trim(),
        password: credenciales.ClaveSol.trim(),
    });

    // 3. Request
    const response = await executeSunatRequest(() =>
        axios.post(url, params.toString(), {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            timeout: 30000,
        }),
    );

    return response.data.access_token;
}
