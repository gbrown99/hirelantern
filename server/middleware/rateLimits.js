const { rateLimit } = require('express-rate-limit');

const shared = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: true,
  legacyHeaders: false,
};

// Ten failed sign-ins per visitor every 15 minutes. Successful ones don't count.
const loginLimiter = rateLimit({
  ...shared,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { error: 'Too many sign-in attempts. Try again in 15 minutes.' },
});

// A hundred changes per visitor every 15 minutes. That's plenty for a person, and it
// stops a script from filling the site with junk. Reading isn't limited.
const changeLimiter = rateLimit({
  ...shared,
  limit: 100,
  skip: (req) => ['GET', 'HEAD', 'OPTIONS'].includes(req.method),
  message: { error: 'Too many changes. Try again in 15 minutes.' },
});

module.exports = { loginLimiter, changeLimiter };
