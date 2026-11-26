const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

// Database file path: backend/gitibaluwa.db
const dbFile = path.resolve(__dirname, '../../gitibaluwa.db');

// Ensure folder exists
const dir = path.dirname(dbFile);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

// Open SQLite database
const db = new DatabaseSync(dbFile);
db.exec('PRAGMA foreign_keys = ON;');

console.log(`✅ SQLite Database connected at: ${dbFile}`);

/**
 * Universal query helper:
 * Converts $1, $2 parameters into ? for SQLite
 */
async function query(sql, params = []) {
  const sqliteSql = sql.replace(/\$(\d+)/g, '?');
  const trimmed = sqliteSql.trim();
  const isSelect = /^(SELECT|PRAGMA|WITH)/i.test(trimmed);

  try {
    const stmt = db.prepare(sqliteSql);
    if (isSelect) {
      const rows = stmt.all(...params);
      return { rows, rowCount: rows.length };
    } else {
      const info = stmt.run(...params);
      return {
        rows: [],
        rowCount: info.changes,
        lastInsertRowid: info.lastInsertRowid
      };
    }
  } catch (err) {
    console.error('Database query error:', err.message, '\nSQL:', sqliteSql, '\nParams:', params);
    throw err;
  }
}

module.exports = {
  query,
  db
};
