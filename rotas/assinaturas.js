const express = require('express');
const db = require('../banco/conexao');
const router = express.Router();

const FORMAS = ['Pix', 'Boleto', 'Cartão'];

// AAAA-MM-DD no horário local. O toISOString usa UTC e pode mudar o dia
function formatar(d) {
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

// volta pro dia 1 antes de somar para não estourar o mês. 31/01 vira 28/02 e 29/02/2028 vira 28/02/2029
function somarPeriodo(inicio, periodo) {
  const fim = new Date(inicio);
  const dia = fim.getDate();
  fim.setDate(1);
  if (periodo === 'ano') fim.setFullYear(fim.getFullYear() + 1);
  else fim.setMonth(fim.getMonth() + 1);
  const ultimoDia = new Date(fim.getFullYear(), fim.getMonth() + 1, 0).getDate();
  fim.setDate(Math.min(dia, ultimoDia));
  return fim;
}

// quem assina sem estar logado cai nesse usuário. Busca pelo e-mail porque o id 1 pode ser de gente real
function usuarioDeTeste() {
  const email = 'teste@folhetim.com';
  const existente = db.prepare('SELECT id FROM usuarios WHERE email = ?').get(email);
  if (existente) return existente.id;
  const info = db
    .prepare('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)')
    .run('Usuário de teste', email, 'sem-login');
  return Number(info.lastInsertRowid);
}

router.post('/', (req, res) => {
  const { plano_id, forma_pagamento, usuario_id } = req.body || {};

  const plano = db.prepare('SELECT * FROM planos WHERE id = ?').get(plano_id);
  if (!plano) return res.status(400).json({ erro: 'Plano inválido' });
  if (!FORMAS.includes(forma_pagamento)) {
    return res.status(400).json({ erro: 'Forma de pagamento inválida' });
  }

  let donoId;
  if (usuario_id == null) {
    donoId = usuarioDeTeste();
  } else {
    const dono = db.prepare('SELECT id FROM usuarios WHERE id = ?').get(usuario_id);
    // o front usa esse código para mandar a pessoa de volta pro login
    if (!dono) {
      return res.status(400).json({ erro: 'Conta não encontrada. Entre novamente.', codigo: 'USUARIO_INVALIDO' });
    }
    donoId = dono.id;
  }

  const hoje = new Date();
  const info = db.prepare(
    `INSERT INTO assinaturas (usuario_id, plano_id, forma_pagamento, data_inicio, data_renovacao)
     VALUES (?, ?, ?, ?, ?)`
  ).run(donoId, plano.id, forma_pagamento, formatar(hoje), formatar(somarPeriodo(hoje, plano.periodo)));
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

router.get('/:id', (req, res) => {
  const assinatura = db.prepare(
    `SELECT a.id, a.forma_pagamento, a.data_inicio, a.data_renovacao,
            p.nome AS plano, p.preco, p.periodo
     FROM assinaturas a JOIN planos p ON p.id = a.plano_id WHERE a.id = ?`
  ).get(req.params.id);
  if (!assinatura) return res.status(404).json({ erro: 'Assinatura não encontrada' });
  res.json(assinatura);
});

module.exports = router;
