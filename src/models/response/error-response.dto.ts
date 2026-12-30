import { ApiProperty } from '@nestjs/swagger';

export default class ErrorResponseDto {
  @ApiProperty({
    example: 'Error de conexión con SUNAT',
    description: 'Mensaje descriptivo del error.',
  })
  message: string;

  @ApiProperty({
    example: '',
    description: 'Código de error, si el origen lo proporciona.',
  })
  code: string;

  @ApiProperty({
    example: '',
    description: 'Tipo de error.',
  })
  type: string;
}
