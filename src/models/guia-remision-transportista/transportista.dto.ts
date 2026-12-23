import { ApiProperty } from '@nestjs/swagger';

export default class Transportista {
    @ApiProperty({ example: '20000000001', description: 'RUC de la empresa transportista.' })
    documento: string;

    @ApiProperty({ example: 'EMPRESA TRANSPORTISTA SA', description: 'Razón social del transportista.' })
    razonSocial: string;

    @ApiProperty({ description: 'Usuario SOL de la empresa transportista.' })
    usuarioSolSunat: string;

    @ApiProperty({ description: 'Clave SOL de la empresa transportista.' })
    claveSolSunat: string;
}