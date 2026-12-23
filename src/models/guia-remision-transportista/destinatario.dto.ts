import { ApiProperty } from '@nestjs/swagger';

export default class Destinatario {
    @ApiProperty({ example: '6', description: 'Tipo de documento de identidad del destinatario.' })
    tipoDocumento: string;

    @ApiProperty({ example: '20000000003', description: 'Número de documento del destinatario.' })
    documento: string;

    @ApiProperty({ example: 'EMPRESA DESTINATARIA SA', description: 'Razón social o nombres del destinatario.' })
    razonSocial: string;
}