const express = require('express');
const db = require('../banco/conexao');
const { gerarHash, senhaConfere } = require('../senha');
const router = express.Router();

router.post('/cadastro', (req, res) => {
  const { nome, email, senha } = req.body || {};
  const nomeLimpo = String(nome || '').trim();
  const emailLimpo = String(email || '').trim().toLowerCase();
  const senhaTxt = String(senha || '');

  if (!nomeLimpo || !emailLimpo.includes('@') || senhaTxt.length < 6) {
    return res.status(400).json({ erro: 'Preencha nome, e-mail e uma senha de 6 ou mais caracteres' });
  }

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
