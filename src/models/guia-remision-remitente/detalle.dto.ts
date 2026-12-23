import { ApiProperty } from '@nestjs/swagger';

class DetalleRemitente {
    @ApiProperty({
        example: '001',
        description: 'Identificador o código interno del producto.',
    })
    idProducto: string;

    @ApiProperty({
        example: 'PRODUCTO DE PRUEBA',
        description: 'Descripción del producto o bien transportado.',
    })
    nombre: string;

    @ApiProperty({
        example: 10,
        description: 'Cantidad de productos transportados.',
    })
    cantidad: number;

    @ApiProperty({
        example: 'NIU',
        description: 'Código de unidad de medida del producto.',
    })
    codigoMedida: string;
}

export default DetalleRemitente;