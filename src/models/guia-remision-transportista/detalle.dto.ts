import { ApiProperty } from '@nestjs/swagger';

export default class DetalleTransportista {
    @ApiProperty({ example: '001', description: 'Identificador o código interno del producto.' })
    idProducto: string;

    @ApiProperty({ example: 'DETALLE DEL PRODUCTO 1', description: 'Descripción del bien transportado.' })
    nombre: string;

    @ApiProperty({ example: 1, description: 'Cantidad transportada.' })
    cantidad: number;

    @ApiProperty({ example: 'NIU', description: 'Código de unidad de medida.' })
    codigoMedida: string;

    @ApiProperty({ example: 2, description: 'Número de línea del documento de referencia.' })
    lineaReferencia: number;
}