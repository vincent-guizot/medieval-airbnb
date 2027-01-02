import fs from 'node:fs';
import databaseConfig from '../../../config/database-url.cjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

function parseDotenvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const result = {};
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

const booleanString = z
  .union([z.boolean(), z.string()])
  .optional()
  .transform((val) => val === true || val === 'true' || val === '1');

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3555),
  CORS_ORIGIN: z.string().min(1).default('http://localhost:5555'),
  APP_NAME: z.string().min(1).default('medieval-airbnb'),
  APP_TYPE: z.string().default('MARKETPLACE'),
  APP_VERSION: z.string().min(1).default('1.0.0'),
  APP_COMMIT: z.string().default('local'),
  DATABASE_URL: z.string().url('DATABASE_URL must be a valid connection URL'),
  DIRECT_URL: z.string().url('DIRECT_URL must be a valid connection URL').optional(),
  SKIP_DB_CREATE: booleanString.default(false),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().optional().default(''),
  JWT_ACCESS_EXPIRES_IN: z.string().min(2).default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().min(2).default('7d'),
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(10),
  ADMIN_EMAIL: z.string().optional().default(''),
  ADMIN_PASSWORD: z.string().optional().default(''),
  ADMIN_NAME: z.string().optional().default('Admin'),
  AI_ENABLED: booleanString.default(false),
  AI_PROVIDER: z.string().optional().default(''),
  AI_MODEL: z.string().optional().default(''),
  AI_TIMEOUT_MS: z.coerce.number().int().positive().default(30000),
  SWAGGER_ENABLED: booleanString.default(true),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

export function loadEnv(overrides = null) {
  const baseEnv = overrides || process.env;
  const nodeEnv = baseEnv.NODE_ENV || 'development';
  const fileValues = {
    ...parseDotenvFile(path.join(rootDir, '.env')),
    ...parseDotenvFile(path.join(rootDir, `.env.${nodeEnv}`)),
    ...parseDotenvFile(path.join(rootDir, '.env.local')),
  };

  const merged = { ...fileValues };
  for (const [key, value] of Object.entries(baseEnv)) {
    if (value !== undefined) {
      merged[key] = value;
    }
  }

  if (!merged.DATABASE_URL && ['development', 'test'].includes(nodeEnv)) {
    merged.DATABASE_URL = merged.DIRECT_URL || databaseConfig.fallbackUrl(nodeEnv);
  }
  if (!merged.DIRECT_URL) delete merged.DIRECT_URL;

  const parsed = envSchema.safeParse(merged);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  return {
    ...parsed.data,
    DIRECT_URL: parsed.data.DIRECT_URL || parsed.data.DATABASE_URL,
    JWT_REFRESH_SECRET: parsed.data.JWT_REFRESH_SECRET || `${parsed.data.JWT_SECRET}_refresh`,
  };
}
