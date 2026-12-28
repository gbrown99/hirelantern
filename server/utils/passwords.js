const bcrypt = require('bcrypt');
const createError = require('http-errors');

const COST = 12;

// bcrypt ignores everything after 72 characters, so don't accept more.
const PASSWORD_PATTERN = /^(?=.*[A-Z])(?=.*[!@#$&*.,?+-]).{8,72}$/;

// Compared against when there's no such account, so the answer takes just as long.
const NOBODYS_HASH = bcrypt.hashSync('nobody has this password', COST);

async function hashPassword(password) {
  if (typeof password !== 'string' || !PASSWORD_PATTERN.test(password)) {
    throw createError(400, 'Passwords need at least 8 characters, a capital letter and a symbol');
  }
  return bcrypt.hash(password, COST);
}

function checkPassword(password, user) {
  return bcrypt.compare(password, user?.password ?? NOBODYS_HASH);
}

module.exports = { hashPassword, checkPassword };
