import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import ResponseCurlException from '../exception/response-curl-exception';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Ocurrió un error inesperado.';
    let code = '';
    let type = '';

    if (exception instanceof ResponseCurlException) {
      message = exception.msg || exception.message;
      code = exception.cod ?? '';
      type = exception.name;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (exceptionResponse && typeof exceptionResponse === 'object') {
        const body = exceptionResponse as {
          message?: string | string[];
          code?: string | number;
          type?: string;
          error?: string;
        };

        if (Array.isArray(body.message)) {
          message = body.message.join(', ');
        } else if (body.message) {
          message = body.message;
        } else if (body.error) {
          message = body.error;
        } else {
          message = exception.message;
        }

        code = body.code !== undefined && body.code !== null
          ? String(body.code)
          : '';
        type = body.type ?? exception.name;
      } else {
        message = exception.message;
        type = exception.name;
      }
    } else if (exception instanceof Error) {
      message = exception.message || message;
      type = exception.name;
    } else if (typeof exception === 'string') {
      message = exception;
    }

    this.logger.error(message, exception instanceof Error ? exception.stack : undefined);

    response.status(status).json({
      message,
      code,
      type,
    });
  }
}
