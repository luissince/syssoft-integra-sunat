

import { ApiProperty } from '@nestjs/swagger';

export default class Certificado {
  // @ApiProperty({
  //   description: 'Nombre o ruta del archivo PFX/P12.',
  //   example: '10200592030.pfx',
  // })
  // @UploadedFile()
  // archivo: Express.Multer.File;

  @ApiProperty({
    description: 'Contraseña de la llave privada, si está protegida.',
    example: '********',
    required: false,
  })
  clave?: string;
}
