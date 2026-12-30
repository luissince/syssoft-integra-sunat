import { ApiProperty } from '@nestjs/swagger';

class Certificado {
    @ApiProperty({
        description: 'Clave privada del certificado digital en formato base64 utilizada para firmar el XML.',
        example: 'SG9sYSBtdW5kbw==...',
    })
    privateKey: string;

    @ApiProperty({
        description: 'Certificado digital público en formato base64, utilizado para validar la firma XML.',
        example: 'SG9sYSBtdW5kbw==...',
    })
    publicKey: string;
}

export default Certificado;