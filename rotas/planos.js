const express = require('express');
const db = require('../banco/conexao');
const router = express.Router();

router.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM planos').all());
});

module.exports = router;
