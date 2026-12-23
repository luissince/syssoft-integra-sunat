import { ApiProperty } from '@nestjs/swagger';

export class CertificadoInfoResponseDto {
  @ApiProperty({
    description: 'Número de serie del certificado.',
    example: '123456789ABCDEF',
  })
  serialNumber: string;

  @ApiProperty({
    description: 'Información del titular del certificado.',
    example: {
      C: 'PE',
      ST: 'Lima',
      O: 'EMPRESA S.A.C.',
      OU: '20548033030',
      CN: 'JUAN PEREZ',
    },
  })
  subject: Record<string, string>;

  @ApiProperty({
    description: 'Información de la entidad emisora.',
    example: {
      C: 'PE',
      O: 'ENTIDAD CERTIFICADORA',
      CN: 'CA ROOT',
    },
  })
  issuer: Record<string, string>;

  @ApiProperty({
    description: 'Fecha desde la cual el certificado es válido.',
    example: '2026-01-01T00:00:00.000Z',
    type: Date,
  })
  startDateTime: Date;

  @ApiProperty({
    description: 'Fecha de vencimiento del certificado.',
    example: '2027-01-01T00:00:00.000Z',
    type: Date,
  })
  expirationDateTime: Date;

  @ApiProperty({
    description: 'Indica si el certificado está dentro de su periodo de vigencia.',
    example: true,
  })
  isCurrentlyValid: boolean;

  @ApiProperty({
    description: 'Huella digital SHA-256 del certificado.',
    example: 'A1B2C3D4E5F6...',
  })
  fingerprint: string;

  @ApiProperty({
    description: 'Indica si la llave privada corresponde al certificado.',
    example: true,
  })
  privateKeyMatches: boolean;
}

export default class GenerarCertificadoResponseDto {
  @ApiProperty({
    description: 'Información del certificado digital.',
    type: CertificadoInfoResponseDto,
  })
  info: CertificadoInfoResponseDto;

  @ApiProperty({
    description: 'Certificado X.509 en formato PEM.',
    example: '-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----',
  })
  certificadoPem: string;

  @ApiProperty({
    description: 'Certificado X.509 en formato DER codificado en Base64.',
    example: 'MIID...',
  })
  certificadoCerBase64: string;

  @ApiProperty({
    description: 'Llave privada RSA en formato PKCS#8 PEM.',
    example: '-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----',
  })
  privatePem: string;
}