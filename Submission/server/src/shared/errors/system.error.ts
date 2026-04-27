import { BaseError } from "./base.error";
import { ErrorCodes } from "../constants/error-codes.enum";

export class InternalServerError extends BaseError {
  statusCode = 500;
  errorCode = ErrorCodes.SYSTEM_ERROR;
  isOperational = true;

  constructor(message = "Internal Server Error") {
    super(message);
  }

  serialize() {
    return {
      message: this.message,
      code: this.errorCode,
      details: { isOperational: this.isOperational },
    };
  }
}
