import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../../../src/app.module';

describe('Products E2E', () => {
  let app: INestApplication;
  let sellerToken: string;
  let buyerToken: string;
  let productId: string;
  const ts = Date.now();

  beforeAll(async () => {
    jest.setTimeout(60000);
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    // seller
    const sellerRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ username: `e2e_prod_seller_${ts}`, password: 'password123', role: 'SELLER' })
      .expect(201);
    sellerToken = sellerRes.body.accessToken;

    // buyer
    const buyerRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ username: `e2e_prod_buyer_${ts}`, password: 'password123', role: 'BUYER' })
      .expect(201);
    buyerToken = buyerRes.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('lists products (empty array initially)', async () => {
    const res = await request(app.getHttpServer()).get('/products').expect(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('SELLER creates a product', async () => {
    const res = await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ productName: 'Prod1', cost: 50, amountAvailable: 10 })
      .expect(201);
    productId = res.body.id;
  });

  it('BUYER cannot create a product', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ productName: 'Hacker', cost: 50, amountAvailable: 1 })
      .expect(403);
  });

  it('SELLER updates product', async () => {
    await request(app.getHttpServer())
      .put(`/products/${productId}`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ amountAvailable: 20 })
      .expect(200);
  });

  it('SELLER deletes product', async () => {
    await request(app.getHttpServer())
      .delete(`/products/${productId}`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .expect(204);
  });
});


