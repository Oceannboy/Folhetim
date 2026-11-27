const express = require('express');
const crypto = require('crypto');
const db = require('../banco/conexao');
const router = express.Router();

// o sal fica junto do hash para dar pra conferir no login
function gerarHash(senha) {
  const sal = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(senha, sal, 64).toString('hex');
  return `${sal}:${hash}`;
}

function senhaConfere(senha, guardado) {
  const [sal, hash] = guardado.split(':');
  const novo = crypto.scryptSync(senha, sal, 64);
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), novo);
}

router.post('/cadastro', (req, res) => {
  const { nome, email, senha } = req.body || {};
  const nomeLimpo = String(nome || '').trim();
  const emailLimpo = String(email || '').trim().toLowerCase();
  const senhaTxt = String(senha || '');

  if (!nomeLimpo || !emailLimpo.includes('@') || senhaTxt.length < 6) {
    return res.status(400).json({ erro: 'Preencha nome, e-mail e uma senha de 6 ou mais caracteres' });
  }

  // sem try/catch: o better-sqlite3 é síncrono, ninguém cadastra o mesmo e-mail entre o select e o insert
  if (db.prepare('SELECT id FROM usuarios WHERE email = ?').get(emailLimpo)) {
    return res.status(409).json({ erro: 'Este e-mail já está cadastrado' });
  }
  const info = db
    .prepare('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)')
    .run(nomeLimpo, emailLimpo, gerarHash(senhaTxt));
  res.status(201).json({ id: Number(info.lastInsertRowid), nome: nomeLimpo });
});

router.post('/login', (req, res) => {
  const { email, senha } = req.body || {};
  const emailLimpo = String(email || '').trim().toLowerCase();
  const usuario = db.prepare('SELECT * FROM usuarios WHERE email = ?').get(emailLimpo);

  // a senha do usuário de teste não tem ":", então ele nunca consegue logar
  if (!usuario || !usuario.senha.includes(':') || !senhaConfere(String(senha || ''), usuario.senha)) {
    return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
  }
  res.json({ id: usuario.id, nome: usuario.nome });
});

router.get('/:id', (req, res) => {
  const usuario = db.prepare('SELECT id, nome, email FROM usuarios WHERE id = ?').get(req.params.id);
  if (!usuario) return res.status(404).json({ erro: 'Usuário não encontrado' });

  const assinatura = db.prepare(`
    SELECT a.id, p.nome AS plano, p.preco, p.periodo, p.telas,
           a.forma_pagamento, a.data_inicio, a.data_renovacao
    FROM assinaturas a
    JOIN planos p ON p.id = a.plano_id
    WHERE a.usuario_id = ?
    ORDER BY a.id DESC
    LIMIT 1
  `).get(usuario.id);

  res.json({ ...usuario, assinatura: assinatura || null });
});

module.exports = router;
