import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../../../src/app.module';

describe('Vending E2E', () => {
  let app: INestApplication;
  let sellerToken: string;
  let buyerToken: string;
  let productId: string;
  const ts = Date.now();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers a SELLER and BUYER, creates a product, deposits and buys', async () => {
    const sellerRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ username: `e2e_seller_${ts}`, password: 'password123', role: 'SELLER' })
      .expect(201);
    sellerToken = sellerRes.body.accessToken;

    const buyerRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ username: `e2e_buyer_${ts}`, password: 'password123', role: 'BUYER' })
      .expect(201);
    buyerToken = buyerRes.body.accessToken;

    const createProduct = await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ productName: 'E2E Cola', cost: 100, amountAvailable: 5 })
      .expect(201);
    productId = createProduct.body.id;

    await request(app.getHttpServer())
      .post('/vending/deposit')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ amount: 50 })
      .expect(201);

    await request(app.getHttpServer())
      .post('/vending/deposit')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ amount: 50 })
      .expect(201);

    const buyRes = await request(app.getHttpServer())
      .post('/vending/buy')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ productId, quantity: 1 })
      .expect(201);

    expect(buyRes.body.totalSpent).toBe(100);
  });
});


