import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { HealthResponse } from '@ingredient-checker/contracts';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Public liveness health check' })
  @ApiOkResponse({
    description: 'Service is running',
    schema: {
      type: 'object',
      required: ['status'],
      additionalProperties: false,
      properties: {
        status: { type: 'string', enum: ['ok'] },
      },
    },
  })
  getHealth(): HealthResponse {
    return { status: 'ok' };
  }
}
