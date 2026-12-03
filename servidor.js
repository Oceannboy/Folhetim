const express = require('express');
const path = require('path');
const criarContaAvaliacao = require('./banco/contaAvaliacao');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/novelas', require('./rotas/novelas'));
app.use('/api/planos', require('./rotas/planos'));
app.use('/api/assinaturas', require('./rotas/assinaturas'));
app.use('/api/usuarios', require('./rotas/usuarios'));

// a hospedagem usa isso para saber se o site está de pé
app.get('/saude', (req, res) => res.json({ ok: true }));

criarContaAvaliacao();

// a hospedagem escolhe a porta e avisa por variável de ambiente
const PORTA = process.env.PORT || 3000;
app.listen(PORTA, '0.0.0.0', () => {
  console.log(`Folhetim rodando na porta ${PORTA}`);
});
