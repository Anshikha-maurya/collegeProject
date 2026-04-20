export const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Not Found - ${req.originalUrl}`));
};

export const errorHandler = (err, req, res, next) => {
  const fallback = res.statusCode === 200 ? 500 : res.statusCode;
  const statusCode = typeof err.statusCode === "number" ? err.statusCode : fallback;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Unexpected error",
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};
