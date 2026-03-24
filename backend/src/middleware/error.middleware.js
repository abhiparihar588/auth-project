export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  
  // Don't clutter console with 401/404 errors during normal auth flows
  if (statusCode !== 401 && statusCode !== 404) {
    console.error('Error:', err);
  }

  res.status(statusCode);

  res.json({
    message: err.message,
    // Only send stack trace if in development mode
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

export const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};
