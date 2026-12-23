import { Body, Controller, Post, Get, Res } from '@nestjs/common';
import { AppService } from './app.service';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiOkResponse,
  ApiInternalServerErrorResponse,
  ApiExcludeController,
} from '@nestjs/swagger';
import { Response } from 'express';

import * as path from 'path';

import Consulta from './dto/consulta.dto';
import GuiaRemisionRemitente from './dto/guia-remision-remitente.dto';
import Factura from './dto/factura.dto';
import GuiaRemisionTransportista from './dto/guia-remision-transportista.dto';
import RespuestaGuiaRemision from './models/response/actualizacion-guia-remision.dto';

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
  facturar(@Body() body: Factura) {
    return this.appService.facturar(body);
  }

  @Post('anular/boleta')
  @ApiOperation({ summary: 'Anular boleta electrónica' })
  anularBoleta(@Body() body: Factura) {
    return this.appService.anularBoleta(body);
  }

  @Post('anular/factura')
  @ApiOperation({ summary: 'Anular factura electrónica' })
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
  @ApiInternalServerErrorResponse({
    description: 'Error durante el procesamiento o comunicación con SUNAT.',
  })
  guiaRemision(@Body() body: GuiaRemisionRemitente): Promise<RespuestaGuiaRemision> {
    return this.appService.guiaRemision(body);
  }

  @Post('guia/remision-traportista')
  @ApiOperation({ summary: 'Enviar guía de remisión transportista' })
  guiaRemisionTrasportista(@Body() body: GuiaRemisionTransportista) {
    return this.appService.guiaRemisionTrasportista(body);
  }

  @Post('consultar')
  @ApiOperation({ summary: 'Consultar estado del comprobante' })
  consultar(@Body() body: Consulta) {
    return this.appService.consultar(body);
  }

  @Post('cdr')
  @ApiOperation({ summary: 'Consultar o recuperar CDR' })
  obtenerCdr(@Body() body: Consulta) {
    return this.appService.obtenerCdr(body);
  }
}