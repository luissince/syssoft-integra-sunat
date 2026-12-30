import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export default class CabeceraTransportista {
    @ApiProperty({ description: 'Identificador interno de la guía de remisión.' })
    idGuiaRemision: string;

    @ApiProperty({ example: '31', description: 'Código del tipo de documento GRE Transportista.' })
    codigo: string;

    @ApiProperty({ example: 'VVV1', description: 'Serie de la guía de remisión.' })
    serie: string;

    @ApiProperty({ example: 1, description: 'Número correlativo de la guía.' })
    numeracion: number;

    @ApiProperty({ example: '2026-12-22', description: 'Fecha de emisión.' })
    fecha: string;

    @ApiProperty({ example: '10:30:00', description: 'Hora de emisión.' })
    hora: string;

    @ApiProperty({ example: 1, description: 'Peso bruto total de la mercancía.' })
    peso: number;

    @ApiProperty({ example: 'KGM', description: 'Código de unidad de medida del peso.' })
    codigoTipoPeso: string;

    @ApiProperty({ example: '2026-12-22', description: 'Fecha de inicio del traslado.' })
    fechaTraslado: string;

    @ApiProperty({ example: '151021', description: 'Ubigeo del punto de partida.' })
    ubigeoPartida: string;

    @ApiProperty({ example: 'DIRECCION PARTIDA', description: 'Dirección de partida.' })
    direccionPartida: string;

    @ApiProperty({ example: '211101', description: 'Ubigeo del punto de llegada.' })
    ubigeoLlegada: string;

    @ApiProperty({ example: 'DIRECCION LLEGADA', description: 'Dirección de llegada.' })
    direccionLlegada: string;

    @ApiProperty({ example: 'ABC444', description: 'Número de placa del vehículo.' })
    numeroPlaca: string;

    @ApiPropertyOptional({ example: 'Obs: observaciones', description: 'Observaciones adicionales de la guía.' })
    observaciones?: string;

    @ApiProperty({ example: '123456789', description: 'Número de ticket generado por SUNAT, cuando corresponda.' })
    numeroTicketSunat: string;
}