const createError = require('http-errors');

// DEMO_MODE=true is for the public demo, where every visitor shares one account.
// The account has no admin rights, so its password can be public.
const DEMO_ACCOUNT = { username: 'demouser', password: 'Try-It-Out-1' };

const demoIsOn = () => process.env.DEMO_MODE === 'true';

function blockSignup(req, res, next) {
  if (demoIsOn()) throw createError(403, 'Sign-up is turned off on the demo');
  next();
}

// Otherwise the first visitor to change the password would lock everyone else out.
function lockDemoAccount(req, res, next) {
  if (demoIsOn() && req.user.username === DEMO_ACCOUNT.username) {
    throw createError(403, "The demo account can't be changed");
  }
  next();
}

module.exports = { DEMO_ACCOUNT, demoIsOn, blockSignup, lockDemoAccount };
