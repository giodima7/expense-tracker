import dotenv from 'dotenv';
import path from 'path';
import url from 'url';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const envLoaded = dotenv.config({ path: path.resolve(__dirname, '../../.env') });

if (envLoaded.error) {
  console.warn('No .env file found, falling back to process.env');
}

const parseList = (value = "") =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const getEnv = (key, fallback) => {
  if (process.env[key]) {
    return process.env[key];
  }
  if (fallback !== undefined) {
    return fallback;
  }
  throw new Error(`Missing required environment variable: ${key}`);
};

export const PORT = Number(getEnv('PORT', 4000));
export const DATABASE_FILE = getEnv('DATABASE_FILE', path.resolve(__dirname, '../data/expenses.db'));
export const NORDIGEN_SECRET_ID = getEnv('NORDIGEN_SECRET_ID', '');
export const NORDIGEN_SECRET_KEY = getEnv('NORDIGEN_SECRET_KEY', '');
export const NORDIGEN_ACCOUNT_IDS = parseList(getEnv('NORDIGEN_ACCOUNT_IDS', ''));
