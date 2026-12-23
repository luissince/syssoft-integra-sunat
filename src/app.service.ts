
import {
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { SoapResultService } from './common/soap/soap-result.service';
import Consulta from './dto/consulta.dto';
import crearGuiaRemisionXml from './common/ubl/guia-remision';
import GuiaRemisionRemitente from './dto/guia-remision-remitente.dto';
import signDocumentXml from './common/xml/sign-document-xml';
import { zipXmlInMemory } from './common/xml/create-zip';
import * as crypto from 'crypto';
import axios, { AxiosError } from 'axios';
import { getTokenApiSunat } from './common/sunat/auth';
import { getStatusDespatchArchive, sendDocumentDespatchAdvice } from './common/sunat/despatch-advice';
import { saveFile } from './common/utils/file.util';
import GuiaRemisionTransportista from './dto/guia-remision-transportista.dto';
import RespuestaGuiaRemision from './models/response/actualizacion-guia-remision.dto';

@Injectable()
export class AppService {

  constructor(
    private readonly soapResultService: SoapResultService,
  ) { }

  // 1. Facturación electrónica: boleta o factura
  async facturar(body: any): Promise<any> {
    // TODO: Implementar envío de boleta o factura a SUNAT
  }

  // 2. Anulación de boleta mediante resumen diario
  async anularBoleta(body: any): Promise<any> {
    // TODO: Implementar resumen diario
  }

  // 3. Anulación de factura mediante comunicación de baja
  async anularFactura(body: any): Promise<any> {
    // TODO: Implementar comunicación de baja
  }

  // 4. Envío de guía de remisión remitente
  async guiaRemision(body: GuiaRemisionRemitente): Promise<RespuestaGuiaRemision> {
    try {
      const credenciales = {
        IdApiSunat: body.empresa.idApiSunat,
        ClaveApiSunat: body.empresa.claveApiSunat,
        NumeroDocumento: body.empresa.documento,
        UsuarioSol: body.empresa.usuarioSolSunat,
        ClaveSol: body.empresa.claveSolSunat,
      };

      const token = await getTokenApiSunat(credenciales, Boolean(body.empresa.tipoEnvio));

      if (body.guiaRemision.numeroTicketSunat) {
        return getStatusDespatchArchive(token, body.guiaRemision.numeroTicketSunat, Boolean(body.empresa.tipoEnvio));
      }

      // 1. Generar XML
      const xml = crearGuiaRemisionXml(body.guiaRemision, body.detalles, body.empresa);

      // 2. Firmar
      const xmlFirmado = signDocumentXml(xml, body.certificado);

      // 3. Comprimir en memoria (SIN tocar disco)
      const fileName = `${body.empresa.documento}-${body.guiaRemision.codigo}-${body.guiaRemision.serie}-${body.guiaRemision.numeracion}`;

      const zipBuffer = zipXmlInMemory(xmlFirmado, fileName + ".xml");

      // 4. Convertir a base64 para enviar a SUNAT por SOAP
      const zipBase64 = zipBuffer.toString('base64');

      // 5. SHA-256 hex (equivale a hash('sha256', $zipContent))
      const hashZip = crypto.createHash('sha256').update(zipBuffer).digest('hex');

      // 6. Armar el contenido para enviar
      const uri = `${body.empresa.documento}-${body.guiaRemision.codigo}-${body.guiaRemision.serie}-${body.guiaRemision.numeracion}`;

      // const filePath = await saveFile('xml/firmados', uri + '.xml', xmlFirmado);

      const data = {
        archivo: {
          nomArchivo: `${fileName}.zip`,
          arcGreZip: zipBase64,
          hashZip: hashZip,
        },
      };

      return await sendDocumentDespatchAdvice(token, uri, Boolean(body.empresa.tipoEnvio), data);
    } catch (error) {
      throw new HttpException(
        (error as Error).message ?? "No se pudo obtener el xml de respuesta.",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

   // 5. Envío de guía de remisión trasportista
  async guiaRemisionTrasportista(body: GuiaRemisionTransportista): Promise<any> {
    try {
      // const credenciales = {
      //   IdApiSunat: body.empresa.idApiSunat,
      //   ClaveApiSunat: body.empresa.claveApiSunat,
      //   NumeroDocumento: body.empresa.documento,
      //   UsuarioSol: body.empresa.usuarioSolSunat,
      //   ClaveSol: body.empresa.claveSolSunat,
      // };

      // const token = await getTokenApiSunat(credenciales, Boolean(body.empresa.tipoEnvio));

      // if (body.guiaRemision.numeroTicketSunat) {
      //   return getStatusDespatchArchive(token, body.guiaRemision.numeroTicketSunat, Boolean(body.empresa.tipoEnvio));
      // }

      // // 1. Generar XML
      // const xml = crearGuiaRemisionXml(body.guiaRemision, body.detalles, body.empresa);

      // // 2. Firmar
      // const xmlFirmado = signDocumentXml(xml, body.certificado);

      // // 3. Comprimir en memoria (SIN tocar disco)
      // const fileName = `${body.empresa.documento}-${body.guiaRemision.codigo}-${body.guiaRemision.serie}-${body.guiaRemision.numeracion}`;

      // const zipBuffer = zipXmlInMemory(xmlFirmado, fileName + ".xml");

      // // 4. Convertir a base64 para enviar a SUNAT por SOAP
      // const zipBase64 = zipBuffer.toString('base64');

      // // 5. SHA-256 hex (equivale a hash('sha256', $zipContent))
      // const hashZip = crypto.createHash('sha256').update(zipBuffer).digest('hex');

      // // 6. Armar el contenido para enviar
      // const uri = `${body.empresa.documento}-${body.guiaRemision.codigo}-${body.guiaRemision.serie}-${body.guiaRemision.numeracion}`;

      // const filePath = await saveFile('xml/firmados', uri + '.xml', xmlFirmado);

      // const data = {
      //   archivo: {
      //     nomArchivo: `${fileName}.zip`,
      //     arcGreZip: zipBase64,
      //     hashZip: hashZip,
      //   },
      // };

      // return await sendDocumentDespatchAdvice(token, uri, Boolean(body.empresa.tipoEnvio), data);
    } catch (error) {
      throw new HttpException(
        (error as Error).message ?? "No se pudo obtener el xml de respuesta.",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // 6. Consulta de estado del comprobante
  async consultar(consulta: Consulta): Promise<any> {
    try {
      return await this.soapResultService.sendGetStatusValid(consulta);
    } catch (error) {
      throw new HttpException(
        (error as Error).message ?? "No se pudo obtener el xml de respuesta.",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // 7. Consulta o recuperación del CDR
  async obtenerCdr(consulta: Consulta): Promise<any> {
    try {
      return await this.soapResultService.sendGetCdrValid(consulta);
    } catch (error) {
      throw new HttpException(
        (error as Error).message ?? "No se pudo obtener el xml de respuesta.",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
