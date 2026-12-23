
import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { SoapResultService } from './common/soap/soap-result.service';
import Consulta from './dto/consulta.dto';
import { crearGuiaRemisionRemitenteXml, crearGuiaRemisionTrasportistaXml } from './common/ubl/guia-remision';
import GuiaRemisionRemitente from './dto/guia-remision-remitente.dto';
import signDocumentXml from './common/xml/sign-document-xml';
import { zipXmlInMemory } from './common/xml/create-zip';
import * as crypto from 'crypto';
import { getTokenApiSunat } from './common/sunat/auth';
import { getStatusDespatchArchive, sendDocumentDespatchAdvice } from './common/sunat/despatch-advice';
import GuiaRemisionTransportista from './dto/guia-remision-transportista.dto';
import RespuestaGuiaRemision from './models/response/actualizacion-guia-remision.dto';
import Certificado from './dto/certificado.dto';
import * as forge from 'node-forge';
import { ZipArchive } from "archiver";
import { PassThrough } from 'node:stream';
import GenerarCertificadoResponseDto from './models/response/generar-certificado-response.dto';
import DescargarCertificadoResponseDto from './models/response/descargar-certificado-response.dto';

@Injectable()
export class AppService {

  constructor(
    private readonly soapResultService: SoapResultService,
  ) { }

  async facturar(body: any): Promise<any> {
    // TODO: Implementar envío de boleta o factura a SUNAT
  }

  async anularBoleta(body: any): Promise<any> {
    // TODO: Implementar resumen diario
  }

  async anularFactura(body: any): Promise<any> {
    // TODO: Implementar comunicación de baja
  }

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
      const xml = crearGuiaRemisionRemitenteXml(body.guiaRemision, body.detalles, body.empresa);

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

  async guiaRemisionTrasportista(body: GuiaRemisionTransportista): Promise<any> {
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
      const xml = crearGuiaRemisionTrasportistaXml(body.guiaRemision, body.detalles, body.empresa);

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

  async generarCertificado(
    archivo: Express.Multer.File,
    certificado: Certificado,
  ): Promise<GenerarCertificadoResponseDto> {
    try {
      // 1. Validar archivo recibido
      if (!archivo || !archivo.buffer) {
        throw new BadRequestException(
          'Debe proporcionar un archivo PFX/P12.',
        );
      }

      // 2. Obtener el contenido del archivo
      const buffer = archivo.buffer;

      // 3. Convertir a ASN.1
      const p12Asn1 = forge.asn1.fromDer(
        buffer.toString('binary'),
      );

      // 4. Abrir archivo PKCS#12 con su contraseña
      const p12 = forge.pkcs12.pkcs12FromAsn1(
        p12Asn1,
        false,
        certificado.clave || '',
      );

      // 5. Extraer llave privada
      const keyBags = p12.getBags({
        bagType: forge.pki.oids.pkcs8ShroudedKeyBag,
      })[forge.pki.oids.pkcs8ShroudedKeyBag];

      if (!keyBags || keyBags.length === 0 || !keyBags[0].key) {
        throw new Error(
          'No se encontró ninguna llave privada en el archivo.',
        );
      }

      const privateKey = keyBags[0].key;

      // 6. Extraer certificado
      const certBags = p12.getBags({
        bagType: forge.pki.oids.certBag,
      })[forge.pki.oids.certBag];

      if (!certBags || certBags.length === 0 || !certBags[0].cert) {
        throw new Error(
          'No se encontró ningún certificado en el archivo.',
        );
      }

      const cert = certBags[0].cert;

      // 7. Validar correspondencia entre llave privada y certificado
      const publicKey = cert.publicKey;

      if (
        !('n' in publicKey) ||
        !('e' in publicKey) ||
        !('n' in privateKey) ||
        !('e' in privateKey) ||
        publicKey.n.compareTo(privateKey.n) !== 0 ||
        publicKey.e.compareTo(privateKey.e) !== 0
      ) {
        throw new Error(
          'La llave privada no corresponde al certificado.',
        );
      }

      // 8. Obtener información del titular
      const subject = cert.subject.attributes.reduce(
        (result, attr) => {
          const key = attr.shortName || attr.name;

          if (key) {
            result[key] = Array.isArray(attr.value)
              ? attr.value.join(', ')
              : String(attr.value);
          }

          return result;
        },
        {} as Record<string, string>,
      );

      // 9. Obtener información del emisor
      const issuer = cert.issuer.attributes.reduce(
        (result, attr) => {
          const key = attr.shortName || attr.name;

          if (key) {
            result[key] = Array.isArray(attr.value)
              ? attr.value.join(', ')
              : String(attr.value);
          }

          return result;
        },
        {} as Record<string, string>,
      );

      // 10. Obtener fechas de vigencia
      const startDateTime = cert.validity.notBefore;
      const expirationDateTime = cert.validity.notAfter;

      const now = new Date();

      const isCurrentlyValid =
        now >= startDateTime && now <= expirationDateTime;

      // 11. Obtener huella digital SHA-256
      const der = forge.asn1.toDer(
        forge.pki.certificateToAsn1(cert),
      ).getBytes();

      const md = forge.md.sha256.create();
      md.update(der);

      const fingerprint = md.digest().toHex().toUpperCase();

      // 12. Convertir certificado a PEM
      const certificadoPem = forge.pki.certificateToPem(cert);

      // 13. Convertir llave privada a PEM
      const privatePem = forge.pki.privateKeyInfoToPem(
        forge.pki.wrapRsaPrivateKey(
          forge.pki.privateKeyToAsn1(privateKey),
        ),
      );

      // 14. Convertir certificado a DER (CER)
      const certificadoCer = forge.asn1.toDer(
        forge.pki.certificateToAsn1(cert),
      ).getBytes();

      const certificadoCerBase64 = Buffer.from(
        certificadoCer,
        'binary',
      ).toString('base64');

      // 15. Retornar información
      return {
        info: {
          serialNumber: cert.serialNumber,
          subject,
          issuer,
          startDateTime,
          expirationDateTime,
          isCurrentlyValid,
          fingerprint,
          privateKeyMatches: true,
        },
        certificadoPem,
        certificadoCerBase64,
        privatePem,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadRequestException(
        error instanceof Error
          ? error.message
          : 'No se pudo procesar el certificado digital.',
      );
    }
  }

  async descargarCertificado(
    archivo: Express.Multer.File,
    certificado: Certificado,
  ): Promise<DescargarCertificadoResponseDto> {
    // Reutilizar el procesamiento existente
    const resultado = await this.generarCertificado(
      archivo,
      certificado,
    );

    // Crear archivo ZIP en memoria
    const zip = new ZipArchive({
      zlib: { level: 9 },
    });

    const output = new PassThrough();
    const chunks: Buffer[] = [];

    const zipBuffer = new Promise<Buffer>((resolve, reject) => {
      output.on('data', (chunk: Buffer) => {
        chunks.push(Buffer.from(chunk));
      });

      output.on('end', () => {
        resolve(Buffer.concat(chunks));
      });

      output.on('error', reject);
      zip.on('error', reject);
    });

    zip.pipe(output);

    // 1. Certificado DER
    zip.append(
      Buffer.from(resultado.certificadoCerBase64, 'base64'),
      { name: 'certificado.cer' },
    );

    // 2. Certificado PEM
    zip.append(resultado.certificadoPem, {
      name: 'certificado.pem',
    });

    // 3. Llave pública
    const publicKeyPem = forge.pki.publicKeyToPem(
      forge.pki.certificateFromPem(
        resultado.certificadoPem,
      ).publicKey,
    );

    zip.append(publicKeyPem, {
      name: 'public.key',
    });

    // 4. Llave privada
    zip.append(resultado.privatePem, {
      name: 'private.key',
    });

    // 5. Información del certificado TXT
    const informacion = [
      'INFORMACION DEL CERTIFICADO DIGITAL',
      '====================================',
      '',
      `RUC: ${resultado.info.subject.OU || 'No especificado'}`,
      `Razon social: ${resultado.info.subject.O || 'No especificada'}`,
      `Titular: ${resultado.info.subject.CN || 'No especificado'}`,
      '',
      'DATOS DEL CERTIFICADO',
      '---------------------',
      `Numero de serie: ${resultado.info.serialNumber}`,
      `Huella digital SHA-256: ${resultado.info.fingerprint}`,
      `Fecha de inicio: ${resultado.info.startDateTime.toISOString()}`,
      `Fecha de vencimiento: ${resultado.info.expirationDateTime.toISOString()}`,
      `Actualmente vigente: ${resultado.info.isCurrentlyValid ? 'SI' : 'NO'}`,
      '',
      'TITULAR (SUBJECT)',
      '-----------------',
      ...Object.entries(resultado.info.subject).map(
        ([key, value]) => `${key}: ${value}`,
      ),
      '',
      'EMISOR (ISSUER)',
      '---------------',
      ...Object.entries(resultado.info.issuer).map(
        ([key, value]) => `${key}: ${value}`,
      ),
      '',
    ].join('\n');

    zip.append(informacion, {
      name: `informacion.txt`,
    });

    // Finalizar ZIP y devolver sus bytes
    await zip.finalize();

    const ruc = resultado.info.subject.OU || 'certificado';

    return {
      ruc,
      zip: await zipBuffer,
    };
  }
}
