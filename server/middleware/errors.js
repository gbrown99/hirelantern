const mongoose = require('mongoose');

// What to say when a value that has to be unique is already in use.
const TAKEN = {
  username: 'That username is already taken',
  email: 'That email is already registered',
  job: 'You have already applied to this job',
  author: 'You have already commented here. Delete your comment to write a new one.',
};

function describe(err) {
  if (err instanceof mongoose.Error.ValidationError) {
    return { status: 400, message: Object.values(err.errors)[0].message };
  }
  // An id in the address that can't be an id.
  if (err instanceof mongoose.Error.CastError) return { status: 404, message: 'Not found' };
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern).find((key) => TAKEN[key]);
    return { status: 409, message: TAKEN[field] ?? 'That already exists' };
  }
  if (err.code === 'LIMIT_FILE_SIZE') return { status: 400, message: 'Photos can be up to 5 MB' };
  if (err.name === 'MulterError') return { status: 400, message: err.message };
  if (err.status >= 400 && err.status < 500) return { status: err.status, message: err.message };
  return { status: 500, message: 'Something went wrong on our side' };
}

// Every error ends up here and goes back as { error: message }. Express needs all
// four arguments to know this handles errors.
function handleErrors(err, req, res, _next) {
  const { status, message } = describe(err);
  if (status >= 500) console.error(err);
  res.status(status).json({ error: message });
}

module.exports = { handleErrors };
