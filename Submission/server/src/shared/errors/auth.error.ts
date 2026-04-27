import { BaseError } from "./base.error";
import { ErrorCodes } from "../constants/error-codes.enum";

export class UnauthorizedError extends BaseError {
  statusCode = 401;
  errorCode = ErrorCodes.UNAUTHORIZED;
  isOperational: boolean = true;

  constructor(message: string = "Unauthorized") {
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

export class ForbiddenError extends BaseError {
  statusCode = 403;
  errorCode = ErrorCodes.FORBIDDEN;
  isOperational: boolean = true;

  constructor(message: string = "Forbidden") {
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
