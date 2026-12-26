// server/utils/databaseService.js
import { dirname } from 'node:path';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

/**
 * Initialize the database connection and provide utility functions
 */
export class DatabaseService {
  constructor(dbPath) {
    fs.mkdirSync(dirname(dbPath), { recursive: true });
    this.db = new DatabaseSync(dbPath);
    this.db.exec('PRAGMA busy_timeout = 5000');
    console.log(`Connected to SQLite database at ${dbPath}`);
  }

  query(sql, params = []) {
    return this.db.prepare(sql).all(...params);
  }

  get(sql, params = []) {
    return this.db.prepare(sql).get(...params);
  }

  run(sql, params = []) {
    return this.db.prepare(sql).run(...params);
  }

  /**
   * Get all paintings from the database
   */
  async getAllPaintings(includeUnpublished = false) {
    let sql = 'SELECT * FROM images';

    if (!includeUnpublished) {
      sql += ' WHERE published = 1';
    }

    sql +=
      " ORDER BY \
      CASE \
      WHEN labelNumber GLOB '[0-9]*' AND labelNumber NOT GLOB '*[^0-9]*' THEN CAST(labelNumber AS INTEGER) \
      WHEN labelNumber GLOB '[^0-9]*[0-9]*' AND substr(labelNumber, 2) NOT GLOB '*[^0-9]*' THEN CAST(substr(labelNumber, 2) AS INTEGER) \
      ELSE labelNumber \
      END;";

    const paintings = await this.query(sql);

    // Transform the data to match the expected format from the API
    return paintings.map((p) => {
      return {
        id: p.publicId,
        title: `Nummer ${p.labelNumber}`,
        imageUrl: `${p.destPath}`,
        destPath: p.destPath,
        category: this.getCategoryFromPath(p.destPath),
        created: p.createdAt,
        labelNumber: p.labelNumber,
        published: p.published === 1,
      };
    });
  }

  /**
   * Get a single painting by ID
   */
  async getPaintingById(id, includeUnpublished = false) {
    let sql = 'SELECT * FROM images WHERE publicId = ?';

    if (!includeUnpublished) {
      sql += ' AND published = 1';
    }

    const painting = await this.get(sql, [id]);

    if (!painting) return null;

    // Transform the data to match the expected format from the API
    return {
      id: painting.publicId,
      title: `Nummer ${painting.labelNumber}`,
      imageUrl: `${painting.destPath}`,
      destPath: painting.destPath,
      category: this.getCategoryFromPath(painting.destPath),
      created: painting.createdAt,
      labelNumber: painting.labelNumber,
      published: painting.published === 1,
    };
  }

  /**
   * Update published status of a painting
   */
  async updatePublishedStatus(id, isPublished) {
    const sql = 'UPDATE images SET published = ?, updatedAt = CURRENT_TIMESTAMP WHERE publicId = ?';
    const result = await this.run(sql, [isPublished ? 1 : 0, id]);
    return result.changes > 0;
  }

  /**
   * Update the label number of a painting
   */
  async updateLabelNumber(id, labelNumber) {
    const sql =
      'UPDATE images SET labelNumber = ?, updatedAt = CURRENT_TIMESTAMP WHERE publicId = ?';
    const result = await this.run(sql, [labelNumber, id]);
    return result.changes > 0;
  }

  /**
   * Extract category from the destPath
   */
  getCategoryFromPath(path) {
    if (!path) return '';

    // Path format is expected to be "Tom van As Kunst/CATEGORY/filename.jpg"
    const parts = path.split('/');

    if (parts.length >= 2) {
      // Return the second part which should be the category
      return parts[1];
    }

    return '';
  }
}
