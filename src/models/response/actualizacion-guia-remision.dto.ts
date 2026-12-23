import { ApiProperty } from '@nestjs/swagger';
import ActualizacionGuiaRemision from './actualizacion-guia-remision.dto';

export default class RespuestaGuiaRemision {
    @ApiProperty({
        example: true,
        description: 'Estado de la operación.',
    })
    state: boolean;

    @ApiProperty({
        example: true,
        description: 'Indica si la solicitud fue aceptada para su procesamiento.',
    })
    accept: boolean;

    @ApiProperty({
        example: '0',
        description: 'Código de respuesta de la operación.',
    })
    code: string;

    @ApiProperty({
        example: 'La guía ha sido aceptada.',
        description: 'Descripción del resultado de la operación.',
    })
    description: string;

    @ApiProperty({
        type: ActualizacionGuiaRemision,
        description: 'Información para actualizar los datos de la guía.',
    })
    update: ActualizacionGuiaRemision;
}