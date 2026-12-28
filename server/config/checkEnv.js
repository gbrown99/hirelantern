const MIN_SECRET_LENGTH = 32;

// Returns a message describing what's wrong with the settings, or null if they're fine.
function checkEnv(env) {
  if (!env.MONGODB_URI) {
    return 'MONGODB_URI is missing. Set it in .env (see the README).';
  }
  if (!env.JWT_SECRET) {
    return 'JWT_SECRET is missing. Set it in .env (see the README).';
  }
  if (env.NODE_ENV === 'production' && env.JWT_SECRET.length < MIN_SECRET_LENGTH) {
    return `JWT_SECRET is too short. Use at least ${MIN_SECRET_LENGTH} random characters (see the README).`;
  }
  return null;
}

module.exports = checkEnv;
