
import {
  Injectable,
  Logger,
} from '@nestjs/common';
import { XMLParser } from 'fast-xml-parser';
import * as AdmZipNS from 'adm-zip';
import * as soap from 'soap';
import { SoapClientService } from './soap-client.service';
import Consulta from '../../dto/consulta.dto';

const AdmZip = (AdmZipNS as any).default || AdmZipNS;


interface SoapResultResponse {
  state: boolean;
  accepted: boolean;
  code: string;
  message: string;
  description?: string;
  fileName?: string;
  xml?: string;
}

@Injectable()
export class SoapResultService {
  private readonly logger = new Logger(SoapResultService.name);

  private readonly parser = new XMLParser({
    ignoreAttributes: false,
    removeNSPrefix: true,
    trimValues: true,
    parseTagValue: false,
  });

  constructor(
    private readonly soapClientService: SoapClientService,
  ) { }

  /**
   * Equivalente a sendGetStatusValid() de PHP.
   */
  async sendGetStatusValid(
    consulta: Consulta,
  ): Promise<SoapResultResponse> {

    const client = await this.soapClientService.getClient();

    client.setSecurity(new soap.WSSecurity(
      consulta.ruc + consulta.usuarioSol,
      consulta.claveSol
    ));

    const [result] = await client.getStatusAsync({
      rucComprobante: consulta.ruc,
      tipoComprobante: consulta.tipoComprobante,
      serieComprobante: consulta.serie,
      numeroComprobante: String(consulta.numeracion),
    });

    if (result?.Fault) {
      const code = String(result.fault.faultcode || '').replace(/\D/g, '');
      const message = result.fault.faultstring || '';

      return {
        state: false,
        accepted: false,
        code,
        message,
      }
    }

    return {
      state: true,
      accepted: result.status.statusCode === "0001",
      code: result.status.statusCode,
      message: result.status.statusMessage,
    };
  }

  /**
   * Equivalente a sendGetCdrValid() de PHP.
   *
   * Importante: el nombre del archivo se recibe como argumento
   * para reutilizar exactamente la convención de nombres del PHP.
   */
  async sendGetCdrValid(
    consulta: Consulta,
  ): Promise<SoapResultResponse> {
    const client = await this.soapClientService.getClient();

    client.setSecurity(new soap.WSSecurity(
      consulta.ruc + consulta.usuarioSol,
      consulta.claveSol
    ));

    const [result] = await client.getStatusCdrAsync({
      rucComprobante: consulta.ruc,
      tipoComprobante: consulta.tipoComprobante,
      serieComprobante: consulta.serie,
      numeroComprobante: String(consulta.numeracion),
    });

    if (result?.Fault) {
      const code = String(result.fault.faultcode || '').replace(/\D/g, '');
      const message = result.fault.faultstring || '';

      return {
        state: false,
        accepted: false,
        code,
        message,
      };
    }

    if (!result.statusCdr?.content) {
      return {
        state: true,
        accepted: false,
        code: result.statusCdr.statusCode,
        message: result.statusCdr.statusMessage,
      };
    }

    const zipBuffer = Buffer.from(result.statusCdr.content, 'base64');

    const zip = new AdmZip(zipBuffer);

    const entry = zip.getEntries().find(e => e.entryName.endsWith('.xml'));
    if (!entry) throw new Error('No se encontró XML en el CDR');

    const xml = entry.getData().toString('utf8');

    const doc = this.parser.parse(xml);

    const docResp =
      doc?.ApplicationResponse?.DocumentResponse?.Response ??
      null;

    if (!docResp) throw new Error('No se encontró respuesta en el CDR');

    return {
      state: true,
      accepted: true,
      code: docResp.ResponseCode,
      message: docResp.Description,
      fileName: `${consulta.ruc}-${consulta.tipoComprobante}-${consulta.serie}-${consulta.numeracion}`,
      xml: xml,
    };
  }

}
