const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

// na hospedagem o banco precisa ficar no disco persistente, por isso o caminho vem de fora
const caminho = process.env.DB_PATH || path.join(__dirname, 'folhetim.db');
fs.mkdirSync(path.dirname(caminho), { recursive: true });

const db = new Database(caminho);
db.pragma('foreign_keys = ON');

db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

// o seed só roda com o banco vazio, senão duplicaria as novelas a cada start
const total = db.prepare('SELECT COUNT(*) AS n FROM novelas').get().n;
if (total === 0) {
  db.exec(fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8'));
}

module.exports = db;
