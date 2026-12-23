import { ApiProperty } from '@nestjs/swagger';

class CabeceraRemitente {
    @ApiProperty({ description: 'Identificador interno de la guía de remisión.' })
    idGuiaRemision: string;

    @ApiProperty({ example: '09', description: 'Código del tipo de documento de guía de remisión.' })
    codigo: string;

    @ApiProperty({ example: 'T001', description: 'Serie de la guía de remisión.' })
    serie: string;

    @ApiProperty({ example: 1, description: 'Número correlativo de la guía de remisión.' })
    numeracion: number;

    @ApiProperty({ example: '2026-12-22', description: 'Fecha de emisión de la guía.' })
    fecha: string;

    @ApiProperty({ example: '10:30:00', description: 'Hora de emisión de la guía.' })
    hora: string;

    @ApiProperty({ example: '0000', description: 'Código del establecimiento anexo de partida.' })
    codigoAnexoPartida: string;

    @ApiProperty({ example: '151021', description: 'Ubigeo del punto de partida.' })
    ubigeoPartida: string;

    @ApiProperty({ example: 'DIRECCION PARTIDA', description: 'Dirección del punto de partida.' })
    direccionPartida: string;

    @ApiProperty({ example: '0000', description: 'Código del establecimiento anexo de llegada.' })
    codigoAnexoLlegada: string;

    @ApiProperty({ example: '211101', description: 'Ubigeo del punto de llegada.' })
    ubigeoLlegada: string;

    @ApiProperty({ example: 'DIRECCION LLEGADA', description: 'Dirección del punto de llegada.' })
    direccionLlegada: string;

    @ApiProperty({ example: '01 | 04', description: 'Código del motivo de traslado.' })
    codigoMotivoTraslado: string;

    @ApiProperty({ example: 'VENTA | Traslado entre establecimiento de una misma empresa', description: 'Descripción del motivo de traslado.' })
    nombreMotivoTraslado: string;

    @ApiProperty({ example: '01 | 02', description: 'Código de la modalidad de traslado.' })
    codigoModalidadTraslado: string;

    @ApiProperty({ example: 'TRANSPORTE PUBLICO | TRANSPORTE PRIVADO', description: 'Descripción de la modalidad de traslado.' })
    nombreModalidadTraslado: string;

    @ApiProperty({ example: 'KGM', description: 'Código de unidad de medida del peso.' })
    codigoTipoPeso: string;

    @ApiProperty({ example: 'Kilogramos', description: 'Descripción de la unidad de medida del peso.' })
    nombreTipoPeso: string;

    @ApiProperty({ example: 10.5, description: 'Peso bruto total de los bienes transportados.' })
    peso: number;

    @ApiProperty({ example: '2026-12-22', description: 'Fecha de inicio del traslado.' })
    fechaTraslado: string;

    @ApiProperty({ example: '001', description: 'Código interno del conductor.' })
    codigoConductor: string;

    @ApiProperty({ example: '12345678', description: 'Número de documento de identidad del conductor.' })
    documentoConductor: string;

    @ApiProperty({ example: 'JUAN PEREZ', description: 'Nombres y apellidos del conductor.' })
    informacionConductor: string;

    @ApiProperty({ example: 'Q12345678', description: 'Número de licencia de conducir (TRANSPORTE PRIVADO).' })
    licenciaConducir: string;

    @ApiProperty({ example: 'ABC444', description: 'Número de placa del vehículo (TRANSPORTE PRIVADO).' })
    numeroPlaca: string;

    @ApiProperty({ example: '01', description: 'Código del tipo de comprobante relacionado.' })
    codigoComprobanteRef: string;

    @ApiProperty({ example: 'FACTURA', description: 'Descripción del tipo de comprobante relacionado.' })
    nombreComprobanteRef: string;

    @ApiProperty({ example: 'F001', description: 'Serie del comprobante relacionado (MOTIVO TRASLADO VENTA).' })
    serieRef: string;

    @ApiProperty({ example: 1, description: 'Número correlativo del comprobante relacionado (MOTIVO TRASLADO VENTA).' })
    numeracionRef: number;

    @ApiProperty({ example: '6', description: 'Tipo de documento de identidad del destinatario.' })
    codDestino: string;

    @ApiProperty({ example: '20123456789', description: 'Número de documento de identidad del destinatario.' })
    documentoDestino: string;

    @ApiProperty({ example: 'EMPRESA DESTINATARIA SA', description: 'Razón social o nombres del destinatario.' })
    informacionDestino: string;

    @ApiProperty({ example: '123456789', description: 'Número de ticket generado por SUNAT, cuando corresponda.' })
    numeroTicketSunat: string;
}

export default CabeceraRemitente;