import { Express } from 'express';
import { Body, Controller, Post, Get, Res, UseInterceptors, UploadedFile, StreamableFile } from '@nestjs/common';
import { AppService } from './app.service';
import * as path from 'path';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiExcludeController,
  ApiConsumes,
  ApiProduces,
} from '@nestjs/swagger';
import { Response } from 'express';
import Consulta from './dto/consulta.dto';
import GuiaRemisionRemitente from './dto/guia-remision-remitente.dto';
import Factura from './dto/factura.dto';
import GuiaRemisionTransportista from './dto/guia-remision-transportista.dto';
import RespuestaGuiaRemision from './models/response/actualizacion-guia-remision.dto';
import ConsultaResponseDto from './models/response/consulta-response.dto';
import ErrorResponseDto from './models/response/error-response.dto';
import GenerarCertificadoResponseDto from './models/response/generar-certificado-response.dto';
import Certificado from './dto/certificado.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiExcludeController()
@Controller()
export class HomeController {
  @Get()
  main(@Res() res: Response) {
    return res.sendFile(
      path.join(process.cwd(), 'public', 'index.html'),
    );
  }
}

@ApiTags('SUNAT')
@Controller('api/v1')
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Post('facturar')
  @ApiOperation({ summary: 'Enviar factura o boleta electrónica' })
  @ApiBody({ type: Factura })
  @ApiOkResponse({ description: 'Factura o boleta electrónica procesada correctamente.' })
  @ApiBadRequestResponse({ description: 'Solicitud inválida.', type: ErrorResponseDto })
  @ApiInternalServerErrorResponse({
    description: 'Error durante el procesamiento o comunicación con SUNAT.',
    type: ErrorResponseDto,
  })
  facturar(@Body() body: Factura) {
    return this.appService.facturar(body);
  }

  @Post('anular/boleta')
  @ApiOperation({ summary: 'Anular boleta electrónica' })
  @ApiOkResponse({ description: 'Anulación de boleta procesada correctamente.' })
  @ApiBadRequestResponse({ description: 'Solicitud inválida.', type: ErrorResponseDto })
  @ApiInternalServerErrorResponse({
    description: 'Error durante el procesamiento o comunicación con SUNAT.',
    type: ErrorResponseDto,
  })
  anularBoleta(@Body() body: Factura) {
    return this.appService.anularBoleta(body);
  }

  @Post('anular/factura')
  @ApiOperation({ summary: 'Anular factura electrónica' })
  @ApiOkResponse({ description: 'Anulación de factura procesada correctamente.' })
  @ApiBadRequestResponse({ description: 'Solicitud inválida.', type: ErrorResponseDto })
  @ApiInternalServerErrorResponse({
    description: 'Error durante el procesamiento o comunicación con SUNAT.',
    type: ErrorResponseDto,
  })
  anularFactura(@Body() body: Factura) {
    return this.appService.anularFactura(body);
  }

  @Post('guia/remision')
  @ApiOperation({
    summary: 'Enviar guía de remisión',
    description: 'Genera, firma y envía la guía de remisión a SUNAT.',
  })
  @ApiBody({ type: GuiaRemisionRemitente })
  @ApiOkResponse({
    description: 'Resultado del envío o consulta de estado de la guía.',
    type: RespuestaGuiaRemision,
  })
  @ApiBadRequestResponse({ description: 'Solicitud inválida.', type: ErrorResponseDto })
  @ApiInternalServerErrorResponse({
    description: 'Error durante el procesamiento o comunicación con SUNAT.',
    type: ErrorResponseDto,
  })
  guiaRemision(@Body() body: GuiaRemisionRemitente): Promise<RespuestaGuiaRemision> {
    return this.appService.guiaRemision(body);
  }

  @Post('guia/remision-traportista')
  @ApiOperation({
    summary: 'Enviar guía de remisión transportista',
    description: 'Genera, firma y envía la guía de remisión transportista a SUNAT.',
  })
  @ApiBody({ type: GuiaRemisionTransportista })
  @ApiOkResponse({
    description: 'Resultado del envío o consulta de estado de la guía.',
    type: RespuestaGuiaRemision,
  })
  @ApiBadRequestResponse({ description: 'Solicitud inválida.', type: ErrorResponseDto })
  @ApiInternalServerErrorResponse({
    description: 'Error durante el procesamiento o comunicación con SUNAT.',
    type: ErrorResponseDto,
  })
  guiaRemisionTrasportista(@Body() body: GuiaRemisionTransportista) {
    return this.appService.guiaRemisionTrasportista(body);
  }

  @Post('consultar')
  @ApiOperation({ summary: 'Consultar estado del comprobante' })
  @ApiBody({ type: Consulta })
  @ApiOkResponse({
    description: 'Estado del comprobante consultado correctamente.',
    type: ConsultaResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Solicitud inválida.', type: ErrorResponseDto })
  @ApiInternalServerErrorResponse({
    description: 'Error durante el procesamiento o comunicación con SUNAT.',
    type: ErrorResponseDto,
  })
  consultar(@Body() body: Consulta) {
    return this.appService.consultar(body);
  }

  @Post('cdr')
  @ApiOperation({ summary: 'Consultar o recuperar CDR' })
  @ApiBody({ type: Consulta })
  @ApiOkResponse({
    description: 'CDR consultado o recuperado correctamente.',
    type: ConsultaResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Solicitud inválida.', type: ErrorResponseDto })
  @ApiInternalServerErrorResponse({
    description: 'Error durante el procesamiento o comunicación con SUNAT.',
    type: ErrorResponseDto,
  })
  obtenerCdr(@Body() body: Consulta) {
    return this.appService.obtenerCdr(body);
  }

  @Post('certificado/generar')
  @ApiOperation({
    summary: 'Procesar certificado digital',
    description: 'Recibe un archivo PFX/P12 y extrae el certificado y la llave privada.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        archivo: {
          type: 'string',
          format: 'binary',
        },
        clave: {
          type: 'string',
          example: '********',
        },
      },
      required: ['archivo'],
    },
  })
  @ApiOkResponse({
    description: 'Certificado procesado correctamente.',
    type: GenerarCertificadoResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Solicitud inválida.', type: ErrorResponseDto })
  @ApiInternalServerErrorResponse({
    description: 'Error durante el procesamiento del certificado digital.',
    type: ErrorResponseDto,
  })
  @UseInterceptors(
    FileInterceptor('archivo', {
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
    }),
  )
  generarCertificado(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: Certificado,
  ) {
    return this.appService.generarCertificado(file, body);
  }

  @Post('certificado/descargar')
  @ApiOperation({
  summary: 'Descargar certificado digital',
  description: `
  Procesa un certificado digital PFX/P12 y genera un archivo ZIP
  con los siguientes archivos:

  1. certificado.cer
    Certificado X.509 en formato DER usado para registrar tu certificado en SUNAT.

  2. certificado.pem
    Certificado X.509 en formato PEM.
    Contiene la llave pública y los datos del titular.

  3. public.key
    Llave pública extraída del certificado.
    Puede utilizarse para verificar firmas digitales.

  4. private.key
    Llave privada en formato PKCS#8 PEM.
    Se utiliza para generar firmas digitales de documentos XML.
    Debe mantenerse protegida y no compartirse con terceros.

  5. informacion.txt
    Información del certificado digital:
    - RUC.
    - Razón social.
    - Nombre del titular.
    - Número de serie.
    - Huella digital SHA-256.
    - Fecha de inicio y vencimiento.
    - Estado de vigencia.
    - Información del titular (Subject).
    - Información del emisor (Issuer).

  IMPORTANTE:
  El archivo private.key contiene información sensible.
  Debe almacenarse de forma segura y no compartirse con terceros.
    `,
})
  @ApiConsumes('multipart/form-data')
  @ApiProduces('application/zip')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        archivo: {
          type: 'string',
          format: 'binary',
        },
        clave: {
          type: 'string',
          example: '********',
        },
      },
      required: ['archivo'],
    },
  })
  @ApiOkResponse({
    description: 'Archivo ZIP generado correctamente.',
    schema: {
      type: 'string',
      format: 'binary',
    },
  })
  @ApiBadRequestResponse({ description: 'Solicitud inválida.', type: ErrorResponseDto })
  @ApiInternalServerErrorResponse({
    description: 'Error durante el procesamiento del certificado digital.',
    type: ErrorResponseDto,
  })
  @UseInterceptors(
    FileInterceptor('archivo', {
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
    }),
  )
  async descargarCertificado(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: Certificado,
    @Res({ passthrough: true }) res: Response,
  ) {
    const resultado = await this.appService.descargarCertificado(
      file,
      body,
    );

    res.set({
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${resultado.ruc}.zip"`,
    });

    return new StreamableFile(resultado.zip);
  }
}