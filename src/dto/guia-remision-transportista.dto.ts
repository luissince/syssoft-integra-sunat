import { ApiProperty } from '@nestjs/swagger';

import Certificado from '../models/certificado.dto';
import CabeceraTransportista from '../models/guia-remision-transportista/cabecera.dto';
import DetalleTransportista from '../models/guia-remision-transportista/detalle.dto';
import EmpresaTransportista from '../models/guia-remision-transportista/transportista.dto';
import Remitente from '../models/guia-remision-transportista/remitente.dto';
import Destinatario from '../models/guia-remision-transportista/destinatario.dto';
import Conductor from '../models/guia-remision-transportista/conductor.dto';
import Empresa from '../models/empresa.dto';

export default class GuiaRemisionTransportista {
    @ApiProperty({
        type: CabeceraTransportista,
        description: 'Datos de la cabecera de la guía de remisión transportista.',
        required: true,
    })
    guiaRemision: CabeceraTransportista;

    @ApiProperty({
        type: [DetalleTransportista],
        description: 'Lista de productos o bienes transportados.',
        required: true,
    })
    detalles: DetalleTransportista[];

    @ApiProperty({
        type: EmpresaTransportista,
        description: 'Datos de la empresa transportista emisora de la guía.',
        required: true,
    })
    transportista: EmpresaTransportista;

    @ApiProperty({
        type: Remitente,
        description: 'Datos de la empresa o persona remitente.',
        required: true,
    })
    remitente: Remitente;

    @ApiProperty({
        type: Destinatario,
        description: 'Datos de la empresa o persona destinataria.',
        required: true,
    })
    destinatario: Destinatario;

    @ApiProperty({
        type: Conductor,
        description: 'Datos del conductor del vehículo.',
        required: true,
    })
    conductor: Conductor;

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