import { BaseError } from "./base.error";
import { ErrorCodes } from "../constants/error-codes.enum";

export class ValidationError extends BaseError {
  statusCode = 400;
  errorCode = ErrorCodes.VALIDATION_ERROR;
  isOperational = true;

  constructor(public fieldErrors: { field: string; message: string }[]) {
    super("Validation failed");
  }

  serialize() {
    return {
      message: this.message,
      code: this.errorCode,
      details: {
        fieldErrors: this.fieldErrors,
        isOperational: this.isOperational,
      },
    };
  }
}
