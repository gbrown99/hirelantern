const cookieParser = require('cookie-parser');
const express = require('express');
const createError = require('http-errors');
const logger = require('morgan');

const { handleErrors } = require('./middleware/errors');
const { changeLimiter } = require('./middleware/rateLimits');

const app = express();
app.disable('x-powered-by');

// Requests arrive through nginx, so read the visitor's address from the header it
// sets. Only proxies on private addresses are trusted to set it.
app.set('trust proxy', 'loopback, linklocal, uniquelocal');

app.use(logger('dev'));
app.use(express.json());
app.use(cookieParser());
app.use((req, res, next) => {
  req.body ??= {}; // Express leaves it undefined when a request has no body.
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});
app.use('/api', changeLimiter);

app.use('/api/session', require('./routes/session'));
app.use('/api/accounts', require('./routes/accounts'));
app.use('/api/profiles', require('./routes/profiles'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/tickets', require('./routes/tickets'));
app.use('/api/users', require('./routes/users'));
app.use('/api/reports', require('./routes/reports'));

app.use((req, res, next) => next(createError(404, 'Not found')));
app.use(handleErrors);

module.exports = app;
