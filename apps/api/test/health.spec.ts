import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import helmet from 'helmet';
import request from 'supertest';
import { healthResponseSchema } from '@ingredient-checker/contracts';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/all-exceptions.filter';

describe('Health endpoint (GET /api/v1/health)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(helmet());
    app.setGlobalPrefix('api');
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    });
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns exactly { status: "ok" } with 200 and no extra internal fields', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/health').expect(200);

    expect(response.body).toStrictEqual({ status: 'ok' });
    expect(Object.keys(response.body)).toStrictEqual(['status']);
    expect(() => healthResponseSchema.parse(response.body)).not.toThrow();
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-request-id']).toBeDefined();
  });

  it('returns a standardized error envelope on unknown routes', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/nonexistent').expect(404);

    expect(response.body).toHaveProperty('error.code', 'NOT_FOUND');
    expect(response.body).toHaveProperty('error.message');
    expect(response.body).toHaveProperty('error.requestId');
    expect(response.body).toHaveProperty('error.timestamp');
  });
});
