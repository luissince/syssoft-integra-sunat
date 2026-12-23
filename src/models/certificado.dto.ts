import { ApiProperty } from '@nestjs/swagger';

class Certificado {
    @ApiProperty({
        description: 'Clave privada del certificado digital utilizada para firmar el XML.',
        example: '-----BEGIN PRIVATE KEY----- ...',
    })
    privateKey: string;

    @ApiProperty({
        description: 'Certificado digital público en formato PEM, utilizado para validar la firma XML.',
        example: '-----BEGIN CERTIFICATE----- ...',
    })
    publicKey: string;
}

export default Certificado;