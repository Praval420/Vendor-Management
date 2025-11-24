const bcrypt = require('bcrypt');
const rounds = parseInt(process.env.BCRYPT_ROUNDS || '12', 10);

async function hashValue(plain) {
  return await bcrypt.hash(plain, rounds);
}

async function compareHash(plain, hash) {
  return await bcrypt.compare(plain, hash);
}

module.exports = { hashValue, compareHash };