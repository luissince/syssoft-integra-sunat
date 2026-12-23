
import {
  Injectable,
  Logger,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Client, createClientAsync } from 'soap';

@Injectable()
export class SoapClientService implements OnModuleInit {
  private readonly logger = new Logger(SoapClientService.name);

  private clientPromise: Promise<Client> | null = null;

  private readonly wsdlPath = join(
    process.cwd(),
    'resources',
    'wsdl',
    'billConsultService.wsdl',
  );

  async onModuleInit(): Promise<void> {
    try {
      const client = await this.getClient();

      this.logger.log('WSDL de consulta SUNAT cargado correctamente');
    } catch (error) {
      this.logger.error(
        'No se pudo cargar el WSDL de consulta SUNAT',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  async getClient(): Promise<Client> {
    if (!existsSync(this.wsdlPath)) {
      throw new Error(`No existe el WSDL: ${this.wsdlPath}`);
    }

    if (this.clientPromise) {
      return this.clientPromise;
    }

    this.clientPromise = (async () => {
      return createClientAsync(this.wsdlPath, {
        wsdl_options: {
          timeout: 30_000,
        },
      });
    })().catch((error: unknown) => {
      this.clientPromise = null;
      throw error;
    });

    try {
      return await this.clientPromise;
    } catch (error) {
      this.logger.error(
        'Error al inicializar el cliente SOAP',
        error instanceof Error ? error.message : String(error),
      );

      throw new ServiceUnavailableException(
        'No se pudo inicializar el cliente SOAP de SUNAT.',
      );
    }
  }

}
