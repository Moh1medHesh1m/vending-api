import * as Joi from 'joi';

export const configSchema = Joi.object({
  PORT: Joi.number().default(3000),
  DATABASE_URL: Joi.string().required(),
  JWT_SECRET: Joi.string().default('dev_secret'),
  LOG_LEVEL: Joi.string().default('info'),
});


