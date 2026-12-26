// server/utils/db.js
import { DatabaseService } from './databaseService';

let dbInstance = null;

export function getDatabase() {
  dbInstance ??= new DatabaseService(useRuntimeConfig().dbPath);
  return dbInstance;
}
