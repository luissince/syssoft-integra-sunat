import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export default class ConsultaResponseDto {
  @ApiProperty({
    example: true,
    description: 'Estado de la operación.',
  })
  state: boolean;

  @ApiProperty({
    example: true,
    description: 'Indica si el comprobante fue aceptado.',
  })
  accepted: boolean;

  @ApiProperty({
    example: '0001',
    description: 'Código de respuesta de SUNAT.',
  })
  code: string;

  @ApiProperty({
    example: 'La constancia existe',
    description: 'Mensaje de respuesta de SUNAT.',
  })
  message: string;

  @ApiPropertyOptional({
    example: 'La constancia existe',
    description: 'Descripción adicional de la respuesta.',
  })
  description?: string;

  @ApiPropertyOptional({
    example: '20123456789-01-F001-1',
    description: 'Nombre del archivo del comprobante consultado.',
  })
  fileName?: string;

  @ApiPropertyOptional({
    example: '<ApplicationResponse>...</ApplicationResponse>',
    description: 'XML del CDR obtenido.',
  })
  xml?: string;
}
