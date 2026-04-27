import { BaseError } from "./base.error";
import { ErrorCodes } from "../constants/error-codes.enum";

export class NotFoundError extends BaseError {
  statusCode = 404;
  errorCode = ErrorCodes.NOT_FOUND;
  isOperational = true;

  constructor(message = "Resource not found") {
    super(message);
  }

  serialize() {
    return {
      message: this.message,
      code: this.errorCode,
      details: {
        isOperational: this.isOperational,
      },
    };
  }
}
