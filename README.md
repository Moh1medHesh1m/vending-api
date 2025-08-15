<h1 align="center">Vending API</h1>

NestJS-based Vending Machine API implementing authentication (JWT), role-based authorization (BUYER/SELLER), product management, and vending operations (deposit, buy, reset). Ships with PostgreSQL and TypeORM. Swagger docs included.

## Architecture (DDD · CQRS · Clean Architecture)
- Domain-Driven Design with a clear separation of layers
- CQRS: commands mutate state, queries read state
- Clean Architecture boundaries: controllers → application (use cases) → domain; infrastructure implements ports
- Technology-agnostic domain and use cases; infrastructure is replaceable
- See the detailed section "Architecture (DDD · CQRS · Clean Architecture)" below for full structure and flow

## Features
- Authentication with JWT
- Role-based authorization
  - SELLER: manage products
  - BUYER: deposit coins, buy, reset
- PostgreSQL + TypeORM with migrations
- Swagger UI (`/docs`) with request/response examples
- Opinionated error handling

## Tech Stack
- Node.js 20, NestJS 10
- PostgreSQL 16, TypeORM 0.3
- Docker + docker-compose
- Validation via class-validator

## Quick Start (Docker)
1) From the `vending-api` directory:

```bash
docker-compose up -d --build
```

2) Services
- API: http://localhost:3000
- Swagger: http://localhost:3000/docs
- Postgres: localhost:5432 (db: vending / user: postgres / password: postgres)

The API container will run migrations automatically, then start the app.

## Local Development (without Docker)
1) Requirements
- Node.js 20
- PostgreSQL 16

2) Install dependencies (if you see peer-dependency issues):
```bash
npm i --force
```

3) Configure environment (example)
```bash
export DATABASE_URL=postgres://postgres:postgres@localhost:5432/vending
export JWT_SECRET=super_secret_change_me
export PORT=3000
```

4) Run migrations and start
```bash
npm run db:migrate:run
npm run start:dev
```

## Configuration
Environment variables (configured in `docker-compose.yml`):

- `PORT` (default: 3000)
- `LOG_LEVEL` (default: info)
- `JWT_SECRET` (default: super_secret_change_me)
- `DATABASE_URL` (e.g. `postgres://postgres:postgres@db:5432/vending`)

## Authentication & Roles
- Obtain a JWT via `POST /auth/login` or `POST /auth/register`.
- Provide the token via `Authorization: Bearer <token>` header.
- In Swagger, click “Authorize” and paste ONLY the token (no `Bearer` prefix). Swagger will prepend it.

Roles:
- SELLER: allowed to `POST/PUT/DELETE /products`
- BUYER: allowed to `POST /vending/deposit|buy|reset`

## Endpoints & Request Bodies

### Auth

Register
```http
POST /auth/register
Content-Type: application/json
{
  "username": "string",
  "password": "string (min 6 chars)",
  "role": "BUYER" | "SELLER"
}
```

Login
```http
POST /auth/login
Content-Type: application/json
{
  "username": "string",
  "password": "string"
}
```

Me (current user)
```http
GET /auth/me
Authorization: Bearer <token>
```

List users (admin-like utility; auth required)
```http
GET /auth/users
Authorization: Bearer <token>
```

Update user (auth required)
```http
PUT /auth/users/:id
Authorization: Bearer <token>
Content-Type: application/json
{
  "username": "string?",
  "password": "string? (min 6)",
  "role": "BUYER" | "SELLER"?
}
```

Delete user (auth required)
```http
DELETE /auth/users/:id
Authorization: Bearer <token>
```

### Products (SELLER only for write)

List products (public)
```http
GET /products
```

Create product (SELLER)
```http
POST /products
Authorization: Bearer <SELLER_TOKEN>
Content-Type: application/json
{
  "productName": "string (required)",
  "cost": 100,          // integer, min 5 (cents)
  "amountAvailable": 20 // integer, min 0
}
```

Update product (SELLER)
```http
PUT /products/:id
Authorization: Bearer <SELLER_TOKEN>
Content-Type: application/json
{
  "productName": "string?",
  "cost": 95?,
  "amountAvailable": 10?
}
```

Delete product (SELLER)
```http
DELETE /products/:id
Authorization: Bearer <SELLER_TOKEN>
```

### Vending (BUYER only)

Deposit coins
```http
POST /vending/deposit
Authorization: Bearer <BUYER_TOKEN>
Content-Type: application/json
{
  "amount": 5 | 10 | 20 | 50 | 100
}
```

Buy product(s)
```http
POST /vending/buy
Authorization: Bearer <BUYER_TOKEN>
Content-Type: application/json
{
  "productId": "uuid",
  "quantity": 1
}
```

Reset deposit
```http
POST /vending/reset
Authorization: Bearer <BUYER_TOKEN>
```

## Architecture (DDD · CQRS · Clean Architecture)

### High-level Overview
This codebase applies Domain-Driven Design (DDD), the CQRS pattern, and Clean Architecture layering to keep business logic independent from frameworks and infrastructure.

### Layered Structure
- `apis/` (Interface/Delivery)
  - NestJS controllers and DTOs
  - Input validation and OpenAPI decorators
  - No business logic

- `application/` (Use Cases)
  - CQRS commands/queries and their handlers
    - Products: `create/update/delete`
    - Users: `list/update/delete`
    - Vending: `deposit/buy/reset`
  - Application services (e.g., `AuthApplicationService`)
  - Ports (interfaces) that define dependencies: persistence, hashing, JWT, unit-of-work

- `domain/` (Core Model)
  - Domain rules, enums, and value objects (e.g., `Coins` for allowed denominations)
  - Technology-agnostic

- `infrastructure/` (Adapters)
  - Implementations of ports: TypeORM repositories, Argon2 hasher, JWT adapter
  - TypeORM entities, data-source, and migrations

### Directory Map (excerpt)
```
src/
  apis/               # HTTP controllers + DTOs
  application/        # Use cases (CQRS) + ports + services
    products/         # commands/*
    users/            # commands/*, queries/*
    vending/          # commands/*
    auth/             # jwt strategy/guard, service
    ports/            # repo/crypto/jwt/uow abstractions
  domain/             # value-objects, enums, domain rules
  infrastructure/     # typeorm repos, entities, uow, adapters
```

### CQRS in Practice
- Commands mutate state (e.g., `CreateProductCommand`, `DepositCommand`, `BuyCommand`).
- Queries return data (e.g., `ListUsersQuery`).
- Handlers encapsulate each use case and are wired through NestJS `@nestjs/cqrs` buses.

### Clean Architecture Dependency Rule
```
Controllers (apis) -> Use cases (application) -> Domain
                            ^
                            |
                     Infrastructure implements Ports
```
- Outer layers depend on inner; never the reverse.
- `application/ports/*` define contracts; `infrastructure/*` provides implementations.

### Typical Request Flow (example: POST /vending/buy)
1) `VendingController.buy()` validates DTO and forwards to CommandBus
2) `BuyCommandHandler` loads required data via `UserRepo`/`ProductRepo`
3) Applies domain rules (funds, stock, change calculation via `Coins` VO)
4) Persists changes via Unit-of-Work/Repos
5) Returns result DTO

### Benefits
- Clear separation of concerns and stable domain core
- Highly testable use cases and domain logic
- Technology choices (DB, crypto, JWT) can change without touching business logic
- Easier maintenance and onboarding thanks to explicit boundaries

## Typical Flows

Happy path (single item)
1) SELLER registers and creates products.
2) BUYER registers and logs in.
3) BUYER deposits coins: e.g. 50 + 50.
4) BUYER buys a product (cost 100).
5) Response includes total spent and change.

Insufficient funds
1) BUYER deposits 50.
2) BUYER tries to buy a 100-cost item -> 400 Bad Request (Insufficient funds).

Reset deposit
1) BUYER deposits 100.
2) BUYER calls reset -> returns change structure / refunded amount.

Security
- BUYER attempting `POST /products` -> 403 Forbidden.
- SELLER attempting `POST /vending/deposit|buy|reset` -> 403 Forbidden.
- Missing/invalid token on protected routes -> 401 Unauthorized.

## Swagger
- Open: http://localhost:3000/docs
- Click “Authorize” and paste ONLY the token (no `Bearer` prefix).

## Migrations & Scripts
Available in `package.json`:

```bash
npm run db:migrate:gen   # generate a migration (diff)
npm run db:migrate:run   # run pending migrations
npm run db:migrate:revert# revert last migration

npm run build            # compile TS → JS
npm run start            # start app
npm run start:dev        # start with watch (dev)
```

Note: In Docker, migrations run automatically before the app starts.

## Run E2E Tests (inside Docker)
Execute the test suites in the running API container:

```bash
# all e2e tests
docker-compose exec api npm run test:e2e

# alternative (using container name from compose)
docker exec -it vending-api npm run test:e2e

# run a specific suite
docker-compose exec api npx jest --config test/jest-e2e.json --runInBand test/e2e/vending/vending.e2e-spec.ts
```

## Troubleshooting
- Installation errors (peer deps): run `npm i --force`.
- 401 Unauthorized: Ensure `Authorization: Bearer <token>` header is present and the token is not expired.
- In Swagger, paste ONLY the token (no `Bearer`) in the auth dialog.
- 403 Forbidden: Role mismatch (e.g., BUYER hitting a SELLER-only route, or vice versa).
- 409 Conflict on register: Username already exists.
- Database empty: Ensure migrations ran; re-run `npm run db:migrate:run` inside the API container if needed.

## License
MIT

<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://coveralls.io/github/nestjs/nest?branch=master" target="_blank"><img src="https://coveralls.io/repos/github/nestjs/nest/badge.svg?branch=master#9" alt="Coverage" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.



With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
