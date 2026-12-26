// Handles requests to routes that do not exist in the application.
export function notFound(req, res, _next) {
  return res.status(404).json({
    // Include the HTTP method and requested URL to identify the missing route.
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// Centralized error-handling middleware for API requests.
// Converts application and database errors into consistent JSON responses.
export function errorHandler(err, _req, res, _next) {
  // Handle malformed JSON received in the request body.
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON payload.' });
  }

  // Handle Mongoose validation errors and return the first available message.
  if (err?.name === 'ValidationError') {
    const messages = Object.values(err.errors || {})
      .map((item) => item.message)
      .filter(Boolean);

    return res.status(400).json({
      message: messages[0] || 'Validation failed.',
    });
  }

  // Handle invalid MongoDB identifier formats.
  if (err?.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid identifier format.' });
  }

  // Handle duplicate key errors, such as an already registered email address.
  if (err?.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field';

    return res.status(409).json({
      message: `A record with this ${duplicateField} already exists.`,
    });
  }

  // Determine the HTTP status code from the error or existing response.
  const statusCode =
    err?.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);

  // Log server-side errors for debugging, except during test execution.
  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  // Return a generic message for server errors to avoid exposing internal details.
  // Client errors retain their specific error message when available.
  return res.status(statusCode).json({
    message:
      statusCode >= 500
        ? 'Internal server error.'
        : err?.message || 'Request failed.',
  });
}