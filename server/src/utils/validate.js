import { AppError } from "./errors.js";

export function validate(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join(", ");
    throw new AppError(message, 400);
  }
  return result.data;
}
