import { AppError } from "../utils/apiResponse.js";

export function validate(schema, source = "body") {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return next(
        new AppError("Validation failed", 400, "VALIDATION_ERROR", flattened.fieldErrors)
      );
    }
    req[source] = parsed.data;
    return next();
  };
}
