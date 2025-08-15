import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../../../src/app.module';

describe('Auth E2E', () => {
  let app: INestApplication;
  const ts = Date.now();
  const initialUser = {
    username: `e2e_auth_user_${ts}`,
    password: 'password123',
    role: 'BUYER',
  } as const;
  let token: string;
  let userId: string;

  beforeAll(async () => {
    jest.setTimeout(60000);
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers a BUYER and returns accessToken', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send(initialUser)
      .expect(201);
    expect(res.body.accessToken).toBeDefined();
    token = res.body.accessToken;
  });

  it('logins and returns accessToken', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: initialUser.username, password: initialUser.password })
      .expect(200);
    expect(res.body.accessToken).toBeDefined();
  });

  it('returns current user (me)', async () => {
    const res = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body.username).toBe(initialUser.username);
    expect(res.body.role).toBe(initialUser.role);
  });

  it('lists users and finds the registered one', async () => {
    const res = await request(app.getHttpServer())
      .get('/auth/users')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const found = (res.body as any[]).find(u => u.username === initialUser.username);
    expect(found).toBeDefined();
    userId = found.id;
  });

  it('updates user username/password/role', async () => {
    const newUsername = `${initialUser.username}_updated`;
    await request(app.getHttpServer())
      .put(`/auth/users/${userId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ username: newUsername, password: 'newpass456', role: 'SELLER' })
      .expect(200);

    // verify via list
    const res = await request(app.getHttpServer())
      .get('/auth/users')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const found = (res.body as any[]).find(u => u.id === userId);
    expect(found.username).toBe(newUsername);
    expect(found.role).toBe('SELLER');
  });

  it('deletes the user', async () => {
    await request(app.getHttpServer())
      .delete(`/auth/users/${userId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204);
  });
});


