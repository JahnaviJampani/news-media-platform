export function notFound(req, res, _next) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON payload.' });
  }

  if (err?.name === 'ValidationError') {
    const messages = Object.values(err.errors || {})
      .map((item) => item.message)
      .filter(Boolean);
    return res.status(400).json({
      message: messages[0] || 'Validation failed.',
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid identifier format.' });
  }

  if (err?.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      message: `A record with this ${duplicateField} already exists.`,
    });
  }

  const statusCode =
    err?.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  return res.status(statusCode).json({
    message:
      statusCode >= 500
        ? 'Internal server error.'
        : err?.message || 'Request failed.',
  });
}
