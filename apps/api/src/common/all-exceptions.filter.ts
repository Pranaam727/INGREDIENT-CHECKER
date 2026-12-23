import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';
import { randomUUID } from 'crypto';
import type { ErrorEnvelope } from '@ingredient-checker/contracts';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request & { requestId?: string }>();

    const requestId = req.requestId ?? randomUUID();
    const isHttp = exception instanceof HttpException;
    const status = isHttp ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    let code = 'INTERNAL_SERVER_ERROR';
    let message = 'An unexpected error occurred.';
    let details: unknown;

    if (isHttp) {
      const body = exception.getResponse();
      code = HttpStatus[status] ?? 'HTTP_ERROR';
      if (typeof body === 'string') {
        message = body;
      } else if (typeof body === 'object' && body !== null) {
        const record = body as Record<string, unknown>;
        if (Array.isArray(record.message)) {
          message = 'Validation failed.';
          details = record.message;
          code = 'VALIDATION_ERROR';
        } else if (typeof record.message === 'string') {
          message = record.message;
        }
      }
    }

    const payload: ErrorEnvelope = {
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
        requestId,
        timestamp: new Date().toISOString(),
      },
    };

    res.status(status).json(payload);
  }
}
