import { ApiPropertyOptional } from '@nestjs/swagger';

export default class ActualizacionGuiaRemision {
    @ApiPropertyOptional({
        example: '0',
        description: 'Código de respuesta de SUNAT.',
    })
    xmlSunat?: string;

    @ApiPropertyOptional({
        example: 'La guía ha sido aceptada.',
        description: 'Descripción de la respuesta obtenida de SUNAT.',
    })
    xmlDescripcion?: string;

    @ApiPropertyOptional({
        example: '123456789',
        description: 'Número de ticket generado por SUNAT al enviar la guía.',
    })
    numeroTicketSunat?: string;

    @ApiPropertyOptional({
        example: 'XXXXXXXX',
        description: 'Código hash obtenido del CDR.',
    })
    codigoHash?: string;
}
