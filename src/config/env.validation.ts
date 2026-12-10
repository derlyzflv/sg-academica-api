import Joi from 'joi';
export type NodeEnv = 'development' | 'production' | 'test';

export interface EnvVars {
    NODE_ENV: NodeEnv;
    PORT: number;
    DATABASE_URL: string;
    JWT_SECRET: string;
    PAYMENT_GATEWAY_URL: string;
    PAYMENT_GATEWAY_SECRET_KEY: string;
    OBSERV_APP_KEY?: string;
    OBSERV_APP_SECRET?: string;
}

export const envValidationSchema = Joi.object<EnvVars, true>({
    NODE_ENV: Joi.string()
        .valid('development', 'production', 'test')
        .default('development'),
    PORT: Joi.number().port().default(3000),
    DATABASE_URL: Joi.string()
        .uri({ scheme: ['postgres', 'postgresql'] })
        .required(),
    JWT_SECRET: Joi.string().min(32).required(),
    PAYMENT_GATEWAY_URL: Joi.string().uri().default("https://api-mock-payment.funvaltech.cloud"),
    PAYMENT_GATEWAY_SECRET_KEY: Joi.string().required(),
    OBSERV_APP_KEY: Joi.string().optional().allow(''),
    OBSERV_APP_SECRET: Joi.string().optional().allow(''),
});

export const envValidationOptions: Joi.ValidationOptions = {
    abortEarly: false,
    allowUnknown: true,
    convert: true,
};