import { ApiProperty } from '@nestjs/swagger';

export default class Remitente {
    @ApiProperty({ example: '6', description: 'Tipo de documento de identidad del remitente.' })
    tipoDocumento: string;

    @ApiProperty({ example: '20000000002', description: 'Número de documento del remitente.' })
    documento: string;

    @ApiProperty({ example: 'EMPRESA REMITENTE SA', description: 'Razón social o nombres del remitente.' })
    razonSocial: string;
}