import { ApiProperty } from '@nestjs/swagger';

export default class DescargarCertificadoResponseDto {
  @ApiProperty({
    description: 'RUC obtenido del subject del certificado digital.',
    example: '20548033030',
  })
  ruc: string;

  @ApiProperty({
    description: 'Archivo ZIP generado en formato binario.',
    type: 'string',
    format: 'binary',
  })
  zip: Buffer;
}