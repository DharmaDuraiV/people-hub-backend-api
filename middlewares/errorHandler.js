class AppError extends Error {
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode || 500;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";

    Error.captureStackTrace(this, this.constructor);
  }
}

const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

const errorHandler = (err, req, res, next) => {
  console.error(err);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // Sequelize Validation Error
  if (err.name === "SequelizeValidationError") {
    statusCode = 400;
    message = err.errors.map((error) => error.message).join(", ");
  }

  // Sequelize Unique Constraint
  if (err.name === "SequelizeUniqueConstraintError") {
    statusCode = 409;
    message = err.errors.map((error) => error.message).join(", ");
  }

  // Sequelize Foreign Key Error
  if (err.name === "SequelizeForeignKeyConstraintError") {
    statusCode = 400;
    message = "Invalid reference. Related record does not exist.";
  }

  // Sequelize Database Error
  if (err.name === "SequelizeDatabaseError") {
    statusCode = 400;
    message = err.message;
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    ...(process.env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
};

const notFound = (req, res, next) => {
  return next(new AppError(`Route not found: ${req.originalUrl}`, 404));
};

module.exports = {
  AppError,
  asyncHandler,
  errorHandler,
  notFound,
};
