import { ApiProperty } from '@nestjs/swagger';

export default class Conductor {
    @ApiProperty({ example: '1', description: 'Tipo de documento de identidad del conductor.' })
    tipoDocumento: string;

    @ApiProperty({ example: '12345678', description: 'Número de documento del conductor.' })
    documento: string;

    @ApiProperty({ example: 'JORGE', description: 'Nombres del conductor.' })
    nombres: string;

    @ApiProperty({ example: 'LOPEZ', description: 'Apellidos del conductor.' })
    apellidos: string;

    @ApiProperty({ example: 'Principal', description: 'Cargo o condición del conductor.' })
    cargo: string;

    @ApiProperty({ example: 'QXXXXXXXX', description: 'Número de licencia de conducir.' })
    licenciaConducir: string;
}