const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const db = new Database(path.join(__dirname, 'folhetim.db'));
db.pragma('foreign_keys = ON');

db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

// o seed só roda com o banco vazio, senão duplicaria as novelas a cada npm start
const total = db.prepare('SELECT COUNT(*) AS n FROM novelas').get().n;
if (total === 0) {
  db.exec(fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8'));
}

module.exports = db;
