function notFound(req, res) {
  res.status(404).json({ error: 'Route not found' });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const status = error.status ||
    (['auth/email-already-exists', 'already-exists'].includes(error.code) ? 409 :
      error.code === 'auth/user-not-found' ? 404 : 500);
  if (status >= 500) console.error(error);
  const message = ['auth/email-already-exists', 'already-exists'].includes(error.code)
    ? 'A record with the same unique value already exists'
    : error.code === 'auth/user-not-found' ? 'User not found'
    : status >= 500 ? 'An unexpected server error occurred' : error.message;
  res.status(status).json({ error: message });
}

module.exports = { notFound, errorHandler };
