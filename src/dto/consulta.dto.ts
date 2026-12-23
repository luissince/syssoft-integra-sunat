import { ApiProperty } from '@nestjs/swagger';
import {
    IsInt,
    IsNotEmpty,
    IsString,
    Length,
    Max,
    Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export default class Consulta {
    @ApiProperty({
        example: '20123456789',
        description: 'Número de RUC del contribuyente.',
        minLength: 11,
        maxLength: 11,
    })
    @IsString()
    @Length(11, 11)
    ruc: string;

    @ApiProperty({
        example: 'MODDATOS',
        description: 'Usuario SOL del contribuyente.',
    })
    @IsString()
    @IsNotEmpty()
    usuarioSol: string;

    @ApiProperty({
        example: '********',
        description: 'Clave SOL del contribuyente.',
    })
    @IsString()
    @IsNotEmpty()
    claveSol: string;

    @ApiProperty({
        example: '09',
        description: 'Código del tipo de comprobante electrónico.',
    })
    @IsString()
    @IsNotEmpty()
    tipoComprobante: string;

    @ApiProperty({
        example: 'T001',
        description: 'Serie del comprobante electrónico.',
    })
    @IsString()
    @IsNotEmpty()
    serie: string;

    @ApiProperty({
        example: 1,
        description: 'Número correlativo del comprobante electrónico.',
        minimum: 1,
        maximum: 2147483647,
        type: Number,
    })
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    numeracion: number;
}