export class AppError extends Error {
  constructor(message, statusCode = 400, code = "BAD_REQUEST", errors = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
    this.isOperational = true;
  }
}

export function sendSuccess(res, data, meta = undefined, statusCode = 200) {
  const payload = { success: true, data };
  if (meta !== undefined) {
    payload.meta = meta;
  }
  return res.status(statusCode).json(payload);
}

export function sendError(res, statusCode, message, code = "ERROR", errors = undefined) {
  const payload = { success: false, message, code };
  if (errors !== undefined) {
    payload.errors = errors;
  }
  return res.status(statusCode).json(payload);
}
