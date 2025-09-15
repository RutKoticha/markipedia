import { isProduction } from "../config/config";
import { BaseError } from "./base.error";
import { ErrorCodes } from "../constants/error-codes.enum";

export class DatabaseError extends BaseError {
  statusCode = 500;
  errorCode = ErrorCodes.DATABASE_ERROR;
  isOperational: boolean = true;

  constructor(message = "Database operation failed", public query?: string) {
    super(message);
  }

  serialize() {
    const details: any = {
      isOperational: this.isOperational,
    };

    if (!isProduction() && this.query) {
      details.query = this.query;
    }

    return {
      message: this.message,
      code: this.errorCode,
      details,
    };
  }
}
