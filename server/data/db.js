import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';
import { DATABASE_FILE } from '../config/index.js';

const ensureDirectory = (dbPath) => {
  const dir = path.dirname(dbPath);
  if (fs.existsSync(dir) === false) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

ensureDirectory(DATABASE_FILE);

const db = new Database(DATABASE_FILE);

const migrate = () => {
  const migrationFile = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../migrations/initial.sql');
  const sql = fs.readFileSync(migrationFile, 'utf-8');
  db.exec(sql);
};

migrate();

export default db;
