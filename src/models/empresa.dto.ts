import { ApiProperty } from '@nestjs/swagger';

class Empresa {
    @ApiProperty({
        example: '20123456789',
        description: 'Número de RUC de la empresa.',
    })
    documento: string;

    @ApiProperty({
        example: 'EMP001',
        description: 'Código interno de identificación de la empresa.',
    })
    codigo: string;

    @ApiProperty({
        example: 'EMPRESA DE PRUEBA SAC',
        description: 'Razón social de la empresa registrada en SUNAT.',
    })
    razonSocial: string;

    @ApiProperty({
        example: 'EMPRESA DE PRUEBA',
        description: 'Nombre comercial de la empresa.',
    })
    nombreEmpresa: string;

    @ApiProperty({
        example: 'MODDATOS',
        description: 'Usuario SOL de la empresa.',
    })
    usuarioSolSunat: string;

    @ApiProperty({
        example: '********',
        description: 'Clave SOL de la empresa.',
    })
    claveSolSunat: string;

    @ApiProperty({
        example: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
        description: 'Identificador de la API de SUNAT.',
    })
    idApiSunat: string;

    @ApiProperty({
        example: '********',
        description: 'Clave de acceso a la API de SUNAT.',
    })
    claveApiSunat: string;

    @ApiProperty({
        example: true,
        description: 'Indica si el envío se realiza en modalidad de desarrollo(false) o producción(true).',
    })
    tipoEnvio: boolean;
}

export default Empresa;