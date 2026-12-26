// seed.js
import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';

// Configuration
const DB_PATH = process.env.DB_PATH || './data/database.sqlite';
const JSON_PATH = process.env.JSON_PATH || './data/images.json';

function seed() {
  console.log('Starting seed process...');
  console.log(`Database path: ${DB_PATH}`);
  console.log(`JSON file path: ${JSON_PATH}`);

  // Ensure the database directory exists
  const dbDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dbDir)) {
    console.log(`Creating database directory: ${dbDir}`);
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const db = new DatabaseSync(DB_PATH);
  const run = (sql, params = []) => db.prepare(sql).run(...params);
  const get = (sql, params = []) => db.prepare(sql).get(...params);

  try {
    // Create table if it doesn't exist
    run(`
      CREATE TABLE IF NOT EXISTS images (
        publicId TEXT PRIMARY KEY,
        oldUrl TEXT,
        newUrl TEXT,
        destPath TEXT,
        labelNumber TEXT,
        published INTEGER,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('Table verified/created');

    // Read and parse JSON data
    const jsonData = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
    console.log(`Found ${jsonData.length} entries in JSON file`);

    // Insert records but skip existing ones
    let inserted = 0;
    let skipped = 0;

    for (const item of jsonData) {
      // Check if record already exists
      const existing = get('SELECT publicId FROM images WHERE publicId = ?', [item.publicId]);

      if (!existing) {
        // Convert boolean to integer for SQLite
        const publishedValue = item.published ? 1 : 0;

        run(
          `INSERT INTO images (publicId, oldUrl, newUrl, destPath, labelNumber, published)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            item.publicId,
            item.oldUrl ?? null,
            item.newUrl ?? null,
            item.destPath ?? null,
            item.labelNumber ?? null,
            publishedValue,
          ]
        );
        inserted++;
      } else {
        skipped++;
      }
    }

    console.log(
      `Seed completed: ${inserted} records inserted, ${skipped} records skipped (already exist)`
    );
  } catch (error) {
    console.error('Error during seed process:', error);
    process.exitCode = 1;
  } finally {
    // Close the database connection
    db.close();
  }
}

seed();
