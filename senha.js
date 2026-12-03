const crypto = require('crypto');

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

module.exports = { gerarHash, senhaConfere };
