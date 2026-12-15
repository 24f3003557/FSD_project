import { AppError } from "../utils/errors.js";

export function notFound(_req, _res, next) {
  next(new AppError("Route not found", 404));
}

export function errorHandler(error, _req, res, _next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || "An unexpected error occurred";

  if (error.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(error.errors).map((item) => item.message).join(", ");
  } else if (error.code === 11000) {
    statusCode = 409;
    message = "A record with that value already exists";
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier";
  }

  if (statusCode >= 500) console.error(error);
  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV !== "production" && statusCode >= 500 ? { stack: error.stack } : {})
  });
}
