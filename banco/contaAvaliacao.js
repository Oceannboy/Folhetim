const db = require('./conexao');
const { gerarHash } = require('../senha');

// conta para o professor testar. Se o banco for recriado, ela volta sozinha no próximo start
function criarContaAvaliacao() {
  const email = 'avaliacao@folhetim.com';
  if (db.prepare('SELECT id FROM usuarios WHERE email = ?').get(email)) return;

  const senha = process.env.SENHA_AVALIACAO || 'folhetim2026';
  db.prepare('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)')
    .run('Avaliação Folhetim', email, gerarHash(senha));
}

module.exports = criarContaAvaliacao;
