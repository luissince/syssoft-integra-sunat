import { ApiProperty } from '@nestjs/swagger';

import Certificado from '../models/certificado.dto';
import Empresa from '../models/empresa.dto';
import CabeceraRemitente from '../models/guia-remision-remitente/cabecera.dto';
import DetalleRemitente from '../models/guia-remision-remitente/detalle.dto';

export default class GuiaRemisionRemitente {
    @ApiProperty({
        type: CabeceraRemitente,
        description: 'Datos de la cabecera de la guía de remisión.',
        required: true,
    })
    guiaRemision: CabeceraRemitente;

    @ApiProperty({
        type: [DetalleRemitente],
        description: 'Lista de productos o bienes transportados.',
        required: true,
    })
    detalles: DetalleRemitente[];

    @ApiProperty({
        type: Empresa,
        description: 'Datos de la empresa emisora de la guía de remisión.',
        required: true,
    })
    empresa: Empresa;

    @ApiProperty({
        type: Certificado,
        description: 'Certificado digital utilizado para firmar el XML.',
        required: true,
    })
    certificado: Certificado;
}