import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Vending API (e2e)', () => {
  let app: INestApplication;
  let http: any;
  let buyerToken = '';
  let sellerToken = '';
  let productId = '';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
    http = app.getHttpServer();
  });

  it('registers seller and buyer, logs in, creates product, lists, deposits, buys, resets', async () => {
    const ts = Date.now();
    // register seller
    const regSeller = await request(http)
      .post('/auth/register')
      .send({ username: `seller_${ts}`, password: 'password', role: 'SELLER' })
      .expect(201);
    sellerToken = regSeller.body.accessToken;
    // register buyer
    const regBuyer = await request(http)
      .post('/auth/register')
      .send({ username: `buyer_${ts}`, password: 'password', role: 'BUYER' })
      .expect(201);
    buyerToken = regBuyer.body.accessToken;

    // create product as seller
    const createProduct = await request(http)
      .post('/products')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ productName: 'Soda', cost: 100, amountAvailable: 10 })
      .expect(201);
    productId = createProduct.body.id;

    // list products as public
    const list = await request(http).get('/products').expect(200);
    expect(list.body.length).toBeGreaterThan(0);

    // deposit coins as buyer
    await request(http).post('/vending/deposit').set('Authorization', `Bearer ${buyerToken}`).send({ amount: 100 }).expect(201);
    await request(http).post('/vending/deposit').set('Authorization', `Bearer ${buyerToken}`).send({ amount: 50 }).expect(201);

    // buy
    const buy = await request(http)
      .post('/vending/buy')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ productId, quantity: 1 })
      .expect(201);
    expect(buy.body.totalSpent).toBe(100);
    expect(buy.body.change['50']).toBe(1);

    // reset (should be zero)
    const reset = await request(http).post('/vending/reset').set('Authorization', `Bearer ${buyerToken}`).send({}).expect(200);
    expect(reset.body.change['5'] + reset.body.change['10'] + reset.body.change['20'] + reset.body.change['50'] + reset.body.change['100']).toBe(0);
  });

  afterAll(async () => {
    await app.close();
  });
});
